from __future__ import annotations

import copy
import csv
import importlib.util
import io
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch
from urllib.error import HTTPError


ROOT = Path(__file__).resolve().parents[2]
SCRIPT = ROOT / "tracks/01-offlabel/offlabel.py"
SPEC = importlib.util.spec_from_file_location("longtail_offlabel", SCRIPT)
offlabel = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(offlabel)


class EvidenceTests(unittest.TestCase):
    def setUp(self):
        self.bundle, self.digest = offlabel.read_json(ROOT / "data/offlabel/evidence.example.json")

    def test_reviewed_scores_include_contradictions_and_exclude_pending(self):
        report = offlabel.rank_evidence(self.bundle, self.digest)
        self.assertEqual([(item["id"], item["review_score"]) for item in report["candidates"]], [("DEMO:beta", 1), ("DEMO:alpha", -3)])
        self.assertTrue(report["candidates"][1]["human_contradiction"])
        self.assertEqual(report["candidates"][0]["pending_studies"], 1)
        self.assertEqual(report["status"], "synthetic_demonstration")

    def test_input_order_does_not_change_result(self):
        expected = offlabel.rank_evidence(self.bundle, self.digest)
        self.bundle["candidates"].reverse()
        for item in self.bundle["candidates"]:
            item["evidence"].reverse()
        self.assertEqual(expected, offlabel.rank_evidence(self.bundle, self.digest))

    def test_approved_filter_does_not_invent_approval(self):
        report = offlabel.rank_evidence(self.bundle, self.digest, approved_only=True)
        self.assertEqual(report["candidates"], [])
        self.assertEqual(len(report["excluded_candidates"]), 2)

    def test_approval_requires_fda_source_and_no_fixture_approval(self):
        approval = {"status": "approved", "source_url": "https://fda.gov.attacker.example/record", "checked_on": "2026-12-12", "reviewer": "Test", "approved_indication": "Fixture only"}
        self.bundle["candidates"][0]["approval"] = approval
        with self.assertRaisesRegex(offlabel.ValidationError, "FDA source"):
            offlabel.validate_evidence(self.bundle)
        approval["source_url"] = "https://www.accessdata.fda.gov/example"
        with self.assertRaisesRegex(offlabel.ValidationError, "Synthetic fixtures"):
            offlabel.validate_evidence(self.bundle)

    def test_duplicate_study_and_url_rejected(self):
        original = self.bundle["candidates"][0]["evidence"][0]
        duplicate = copy.deepcopy(original)
        self.bundle["candidates"][0]["evidence"].append(duplicate)
        with self.assertRaisesRegex(offlabel.ValidationError, "duplicate study"):
            offlabel.validate_evidence(self.bundle)
        duplicate["study_id"] = "new-id"
        duplicate["source_url"] += "#different-section"
        with self.assertRaisesRegex(offlabel.ValidationError, "duplicate study"):
            offlabel.validate_evidence(self.bundle)

    def test_duplicate_bibliographic_case_and_url_aliases(self):
        studies = self.bundle["candidates"][0]["evidence"]
        studies[0]["study_id"] = "PMID:00123"
        studies[1]["study_id"] = "pmid: 123"
        with self.assertRaisesRegex(offlabel.ValidationError, "duplicate study"):
            offlabel.validate_evidence(self.bundle)
        studies[1]["study_id"] = "unique-test-id"
        studies[0]["source_url"] = "https://pubmed.ncbi.nlm.nih.gov/123/"
        studies[1]["source_url"] = "https://PUBMED.ncbi.nlm.nih.gov/00123/?utm_source=test#abstract"
        with self.assertRaisesRegex(offlabel.ValidationError, "duplicate study"):
            offlabel.validate_evidence(self.bundle)
        self.assertEqual(offlabel.canonical_study("DOI:10.1000/ABC"), offlabel.canonical_study("https://doi.org/10.1000/abc"))
        studies[0]["source_url"] = "https://publisher.example/record-one"
        with self.assertRaisesRegex(offlabel.ValidationError, "duplicate study"):
            offlabel.validate_evidence(self.bundle)

    def test_pending_negative_evidence_stays_visible_without_a_score(self):
        bundle, digest = offlabel.read_json(ROOT / "data/cmt1a/evidence.json")
        candidate = offlabel.rank_evidence(bundle, digest)["candidates"][0]
        self.assertEqual(candidate["review_score"], 0)
        self.assertEqual(candidate["scoring_status"], "not_scored")
        self.assertFalse(candidate["human_contradiction"])
        self.assertTrue(candidate["pending_human_contradiction"])
        self.assertEqual(candidate["pending_studies"], 2)
        self.assertEqual(candidate["regulatory_verification"], "held_for_approval_verification")

    def test_invalid_dates_and_unknown_fields_fail_closed(self):
        self.bundle["updated_at"] = "2026-02-30"
        with self.assertRaisesRegex(offlabel.ValidationError, "valid date"):
            offlabel.validate_evidence(self.bundle)
        self.bundle["updated_at"] = "2026-12-12"
        self.bundle["canddiates"] = []
        with self.assertRaisesRegex(offlabel.ValidationError, "unknown fields"):
            offlabel.validate_evidence(self.bundle)

    def test_reviewed_requires_attribution(self):
        self.bundle["candidates"][0]["evidence"][0]["reviewer"] = ""
        with self.assertRaisesRegex(offlabel.ValidationError, "reviewer"):
            offlabel.validate_evidence(self.bundle)

    def test_json_duplicate_keys_and_nan_rejected(self):
        for text in ['{"a": 1, "a": 2}', '{"a": NaN}', '{"a": Infinity}']:
            with self.subTest(text=text), self.assertRaises(offlabel.ValidationError):
                offlabel.unique_json(text)

    def test_sources_reject_javascript_and_credentials(self):
        study = self.bundle["candidates"][0]["evidence"][0]
        for url in ["javascript:alert(1)", "https://user:password@example.org/a", "https://example.org/<script>", "https://[bad", "https://example.org:invalid/a"]:
            study["source_url"] = url
            with self.subTest(url=url), self.assertRaises(offlabel.ValidationError):
                offlabel.validate_evidence(self.bundle)

    def test_wrong_enum_types_fail_with_actionable_validation_errors(self):
        for field in ["model", "direction", "review_status"]:
            bundle = copy.deepcopy(self.bundle)
            bundle["candidates"][0]["evidence"][0][field] = []
            with self.subTest(field=field), self.assertRaises(offlabel.ValidationError):
                offlabel.validate_evidence(bundle)
        self.bundle["candidates"][0]["approval"]["status"] = {}
        with self.assertRaises(offlabel.ValidationError):
            offlabel.validate_evidence(self.bundle)

    def test_export_provenance_graph_and_formula_escaping(self):
        self.bundle["candidates"][1]["name"] = "  =HYPERLINK(\"https://example.org\")"
        report = offlabel.rank_evidence(self.bundle, self.digest)
        with tempfile.TemporaryDirectory() as directory:
            output = Path(directory)
            offlabel.export_report(report, output)
            self.assertEqual(sorted(item.name for item in output.iterdir()), ["pathway-graph.json", "ranked.csv", "ranked.json", "report.md"])
            with (output / "ranked.csv").open() as handle:
                rows = list(csv.DictReader(handle))
            self.assertTrue(rows[0]["name"].startswith("'"))
            graph = json.loads((output / "pathway-graph.json").read_text())
            self.assertEqual(len(graph["edges"]), 4)
            self.assertEqual(graph["input_sha256"], self.digest)
            self.assertIn("not validated causal", graph["semantics"])
            self.assertIn(self.digest, (output / "report.md").read_text())

    def test_cli_rejects_bad_input_without_output(self):
        with tempfile.TemporaryDirectory() as directory:
            invalid = Path(directory) / "bad.json"
            invalid.write_text("{}")
            output = Path(directory) / "report"
            process = subprocess.run([sys.executable, str(SCRIPT), "rank", str(invalid), "--output", str(output)], capture_output=True, text=True)
            self.assertEqual(process.returncode, 2)
            self.assertFalse(output.exists())
            self.assertIn("schema_version", process.stderr)


class RetrievalTests(unittest.TestCase):
    def test_pubmed_import_records_truncation_without_credentials(self):
        search = {"esearchresult": {"idlist": ["123"], "count": "4"}}
        summary = {"result": {"123": {"title": "Example metadata", "fulljournalname": "Fixture", "pubdate": "2020", "articleids": [{"idtype": "doi", "value": "10.0/test"}]}}}
        with tempfile.TemporaryDirectory() as directory, patch.object(offlabel, "fetch_json", side_effect=[(search, "a" * 64), (summary, "b" * 64)]) as fetch, patch.object(offlabel.time, "sleep"), patch.dict(os.environ, {"NCBI_API_KEY": "secret-for-unit-test"}):
            result = offlabel.import_pubmed("condition AND trial", "developer@example.org", 1, Path(directory))
            self.assertTrue(result["truncated"])
            self.assertFalse(result["complete"])
            self.assertEqual(result["records"][0]["review_status"], "pending")
            self.assertIn("api_key=secret-for-unit-test", fetch.call_args_list[0].args[0])
            for path in Path(directory).iterdir():
                self.assertNotIn("secret-for-unit-test", path.read_text())
                self.assertNotIn("developer@example.org", path.read_text())

    def test_empty_pubmed_search_is_complete(self):
        with tempfile.TemporaryDirectory() as directory, patch.object(offlabel, "fetch_json", return_value=({"esearchresult": {"idlist": [], "count": "0"}}, "f" * 64)) as fetch:
            result = offlabel.import_pubmed("no hits", "developer@example.org", 10, Path(directory))
            self.assertTrue(result["complete"])
            self.assertEqual(fetch.call_count, 1)
            self.assertEqual(json.loads((Path(directory) / "pubmed-summary.json").read_text()), {})

    def test_pubmed_error_does_not_write_partial_results(self):
        with tempfile.TemporaryDirectory() as directory, patch.object(offlabel, "fetch_json", return_value=({"esearchresult": {"idlist": [], "count": "0", "errorlist": {"phrasesnotfound": ["bad"]}}}, "f" * 64)):
            output = Path(directory) / "new"
            with self.assertRaises(offlabel.ValidationError):
                offlabel.import_pubmed("query", "developer@example.org", 10, output)
            self.assertFalse(output.exists())

    def target_payload(self):
        return {"data": {"disease": {"id": "MONDO_0005301", "name": "Fixture disease label", "associatedTargets": {"count": 2, "rows": [{"target": {"id": "ENSG00000000001", "approvedSymbol": "DEMO"}, "score": 0.5, "datasourceScores": [{"id": "example", "score": 0.5}]}]}}}}

    def test_targets_uses_current_pinned_schema_and_labels_associations(self):
        with tempfile.TemporaryDirectory() as directory, patch.object(offlabel, "fetch_json", return_value=(self.target_payload(), "c" * 64)) as fetch:
            report = offlabel.import_targets("MONDO_0005301", 1, Path(directory))
            endpoint, payload = fetch.call_args.args
            self.assertEqual(endpoint, "https://api.2612.platform.opentargets.org/graphql")
            self.assertIn("$page: Page!", payload["query"])
            self.assertTrue(report["truncated"])
            self.assertIn("not drug efficacy", report["limitations"][0])

    def test_partial_graphql_errors_are_rejected(self):
        response = self.target_payload()
        response["errors"] = [{"message": "partial failure"}]
        with tempfile.TemporaryDirectory() as directory, patch.object(offlabel, "fetch_json", return_value=(response, "f" * 64)):
            with self.assertRaisesRegex(offlabel.ValidationError, "GraphQL errors"):
                offlabel.import_targets("MONDO_0005301", 1, Path(directory))

    def test_nonfinite_and_out_of_range_targets_rejected(self):
        for score in [float("inf"), float("nan"), -0.1, 1.1, True]:
            response = self.target_payload()
            response["data"]["disease"]["associatedTargets"]["rows"][0]["score"] = score
            with tempfile.TemporaryDirectory() as directory, patch.object(offlabel, "fetch_json", return_value=(response, "f" * 64)):
                with self.subTest(score=score), self.assertRaises(offlabel.ValidationError):
                    offlabel.import_targets("MONDO_0005301", 1, Path(directory))

    def test_http_retry_is_bounded_and_secrets_are_not_in_error(self):
        error = HTTPError("https://example.org/?api_key=secret", 429, "limit", {}, None)
        with patch.object(offlabel, "urlopen", side_effect=error) as opened, patch.object(offlabel.time, "sleep"):
            with self.assertRaises(offlabel.ValidationError) as caught:
                offlabel.fetch_json("https://example.org/?api_key=secret")
            self.assertEqual(opened.call_count, 3)
            self.assertNotIn("secret", str(caught.exception))


if __name__ == "__main__":
    unittest.main()
