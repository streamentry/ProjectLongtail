from __future__ import annotations

import importlib.util
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch


ROOT = Path(__file__).resolve().parents[2]
SCRIPT = ROOT / "tracks/03-upstream/audit.py"


def load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


audit = load("longtail_audit", SCRIPT)
reproducer = load("longtail_reproducer", ROOT / "tracks/03-upstream/reproduce.py")


class AuditTests(unittest.TestCase):
    def test_actual_owned_fixture_yields_two_triage_prompts(self):
        report = audit.scan(ROOT / "tracks/03-upstream/fixtures")
        self.assertTrue(report["complete"])
        self.assertEqual([item["rule_id"] for item in report["findings"]], ["LT-PY-001", "LT-PY-002"])
        self.assertTrue(all(item["path"] == "unsafe_patterns.py" for item in report["findings"]))

    def test_import_aliases_and_unsafe_patterns(self):
        source = '''import subprocess as sp
from pickle import loads as decode
import tempfile
import requests
import os
sp.run(command, shell=True)
decode(user_bytes)
tempfile.mktemp()
requests.get(url, verify=False)
os.system(command)
eval(user_input)
'''
        results = audit.analyze(source, "sample.py")
        self.assertEqual({item["rule_id"] for item in results}, set(audit.RULES))
        self.assertEqual([item["line"] for item in results], list(range(6, 12)))
        self.assertTrue(all(item["status"] == "needs_manual_triage" for item in results))

    def test_safe_examples_comments_and_strings_do_not_trigger(self):
        source = '''import subprocess
import tempfile
import requests
# eval(user_input)
text = "pickle.loads(user_input)"
subprocess.run(["echo", "literal"], shell=False)
requests.get("https://example.org", verify=True)
tempfile.NamedTemporaryFile()
'''
        self.assertEqual(audit.analyze(source), [])

    def test_unicode_columns_and_repeated_findings_are_distinct(self):
        results = audit.analyze("a='é'; eval(data)\na='é'; eval(data)\n")
        self.assertEqual([item["column"] for item in results], [8, 8])
        self.assertNotEqual(results[0]["fingerprint"], results[1]["fingerprint"])

    def test_scan_never_executes_input(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            sentinel = root / "must-not-exist"
            (root / "input.py").write_text(f"from pathlib import Path\nPath({str(sentinel)!r}).write_text('side effect')\neval(input())\n")
            report = audit.scan(root)
            self.assertFalse(sentinel.exists())
            self.assertTrue(report["complete"])
            self.assertEqual(report["summary"]["findings"], 1)
            self.assertEqual(report["scanned_files"][0]["path"], "input.py")

    def test_syntax_errors_surface_as_incomplete(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / "broken.py").write_text("def broken(\n")
            report = audit.scan(root)
            self.assertFalse(report["complete"])
            self.assertEqual(report["summary"]["errors"], 1)
            self.assertEqual(report["errors"][0]["reason"], "SyntaxError")

    def test_no_symlink_following_or_dependency_scan(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory) / "repo"
            root.mkdir()
            external = Path(directory) / "external.py"
            external.write_text("eval(untrusted)\n")
            (root / "linked.py").symlink_to(external)
            dependencies = root / "node_modules"
            dependencies.mkdir()
            (dependencies / "skip.py").write_text("eval(untrusted)\n")
            report = audit.scan(root)
            self.assertEqual(report["findings"], [])
            self.assertEqual(report["summary"]["ignored"], 1)
            self.assertFalse(report["complete"])

    def test_hard_file_limit_is_disclosed(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            for name in ["a.py", "b.py", "c.py"]:
                (root / name).write_text("x = 1\n")
            report = audit.scan(root, max_files=2)
            self.assertTrue(report["truncated"])
            self.assertFalse(report["complete"])
            self.assertEqual(report["summary"]["scanned"], 2)

    def test_unreadable_directory_cannot_report_a_complete_scan(self):
        def failed_walk(root, **kwargs):
            kwargs["onerror"](PermissionError(13, "permission denied", str(root / "denied")))
            return iter([])
        with tempfile.TemporaryDirectory() as directory, patch.object(audit.os, "walk", side_effect=failed_walk):
            report = audit.scan(Path(directory))
            self.assertFalse(report["complete"])
            self.assertEqual(report["summary"]["errors"], 1)

    def test_symlink_directories_are_disclosed(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory) / "repo"
            root.mkdir()
            external = Path(directory) / "external"
            external.mkdir()
            (external / "outside.py").write_text("eval(untrusted)\n")
            (root / "linked").symlink_to(external, target_is_directory=True)
            report = audit.scan(root)
            self.assertFalse(report["complete"])
            self.assertEqual(report["summary"]["ignored"], 1)
            self.assertEqual(report["findings"], [])

    def test_large_file_and_encoding(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / "large.py").write_bytes(b"#" * (audit.MAX_FILE_BYTES + 1))
            (root / "latin.py").write_bytes(b"# coding: latin-1\nname = 'caf\xe9'\n")
            report = audit.scan(root)
            self.assertEqual(report["summary"]["ignored"], 1)
            self.assertEqual(report["summary"]["scanned"], 1)
            self.assertEqual(report["summary"]["errors"], 0)

    def test_sarif_and_fingerprints_are_stable(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / "demo.py").write_text("eval(untrusted)\n")
            report = audit.scan(root)
            self.assertEqual(report, audit.scan(root))
            sarif = audit.sarif(report)
            result = sarif["runs"][0]["results"][0]
            self.assertEqual(sarif["version"], "2.1.0")
            self.assertEqual(result["locations"][0]["physicalLocation"]["artifactLocation"]["uri"], "demo.py")
            self.assertEqual(result["partialFingerprints"]["longtailFingerprint/v1"], report["findings"][0]["fingerprint"])

    def test_cli_findings_opt_in_failure_and_invalid_input(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            source = root / "demo.py"
            source.write_text("eval(untrusted)\n")
            command = [sys.executable, str(SCRIPT), "scan", str(source), "--output", str(root / "report.json")]
            self.assertEqual(subprocess.run(command, capture_output=True).returncode, 0)
            self.assertEqual(subprocess.run(command + ["--fail-on-findings"], capture_output=True).returncode, 1)
            report = json.loads((root / "report.json").read_text())
            self.assertEqual(report["status"], "triage_only")

    def test_sarif_encodes_paths_as_relative_uris(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / "name #1.py").write_text("eval(untrusted)\n")
            results = audit.sarif(audit.scan(root))["runs"][0]["results"]
            self.assertEqual(results[0]["locations"][0]["physicalLocation"]["artifactLocation"]["uri"], "name%20%231.py")


class ReproducerTests(unittest.TestCase):
    def test_owned_regression_corpus_fails_before_and_passes_after(self):
        report = reproducer.reproduce(cases=50)
        self.assertTrue(report["passed"])
        self.assertGreaterEqual(report["vulnerable_failures_reproduced"], 52)
        self.assertEqual(report["fixed_regressions"], 0)
        self.assertEqual(report["status"], "owned_synthetic_fixture")
        self.assertEqual(report, reproducer.reproduce(cases=50))

    def test_reproducer_limit_is_bounded(self):
        with self.assertRaises(ValueError):
            reproducer.reproduce(cases=10001)


if __name__ == "__main__":
    unittest.main()
