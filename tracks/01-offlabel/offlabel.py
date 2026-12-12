#!/usr/bin/env python3
"""Small, auditable literature retrieval and evidence-review tools. Python 3.10+."""

from __future__ import annotations

import argparse
import csv
from datetime import date, datetime, timezone
import hashlib
import html
import json
import math
import os
from pathlib import Path
import re
import sys
import time
from typing import Any
from urllib.error import HTTPError, URLError
from urllib.parse import parse_qsl, unquote, urlencode, urlsplit, urlunsplit
from urllib.request import Request, urlopen


SCHEMA_VERSION = 1
MAX_BYTES = 5_000_000
WEIGHTS = {"human_interventional": 5, "human_observational": 3, "animal": 2,
           "cell": 1, "in_silico": 0.5, "review": 0}
SIGNS = {"supports": 1, "contradicts": -1, "neutral": 0}
NCBI = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/"
TARGETS_ENDPOINT = "https://api.2612.platform.opentargets.org/graphql"
TARGETS_QUERY = """query LongtailAssociations($efoId: String!, $page: Page!) {
  disease(efoId: $efoId) {
    id name
    associatedTargets(page: $page, sort: {key: "score", direction: DESCENDING}) {
      count rows { target { id approvedSymbol } score datasourceScores { id score } }
    }
  }
}"""
LIMITATIONS = [
    "Evidence-review scores are an explicit, unvalidated prioritisation heuristic, not a probability of efficacy, safety, or clinical benefit.",
    "Study counts are not a meta-analysis. Sample size, bias, endpoint relevance, dose, toxicity, and independent replication require domain review.",
    "All claims and regulatory records are curator assertions; the program validates their structure, not their truth. Approved for one indication does not mean approved for this disease.",
    "A target association or pathway edge is not causal proof. No treatment, prescribing, or self-medication decision should be inferred from this report.",
    "Search snapshots may be incomplete and change over time. Imported metadata does not automatically become reviewed evidence.",
]


class ValidationError(ValueError):
    """Input cannot support an auditable output."""


def require(condition: bool, message: str) -> None:
    if not condition:
        raise ValidationError(message)


def nonempty(value: Any, where: str, limit: int = 20_000) -> str:
    require(isinstance(value, str) and bool(value.strip()) and len(value) <= limit,
            f"{where} must be a non-empty string of at most {limit} characters")
    require(not any(ord(ch) < 32 and ch not in "\n\t\r" for ch in value), f"{where} contains control characters")
    return value.strip()


def iso_date(value: Any, where: str) -> str:
    require(isinstance(value, str) and re.fullmatch(r"\d{4}-\d{2}-\d{2}", value) is not None,
            f"{where} must be YYYY-MM-DD")
    try:
        date.fromisoformat(value)
    except ValueError as exc:
        raise ValidationError(f"{where} is not a valid date") from exc
    return value


def https_url(value: Any, where: str) -> str:
    value = nonempty(value, where, 4000)
    try:
        parsed = urlsplit(value)
        _ = parsed.port
    except ValueError as exc:
        raise ValidationError(f"{where} is not a valid URL") from exc
    require(parsed.scheme == "https" and bool(parsed.hostname) and not parsed.username and not parsed.password,
            f"{where} must be a public HTTPS URL without credentials")
    require(not re.search(r"[\s<>]", value), f"{where} must not contain whitespace or markup")
    return value


def unique_json(raw: bytes | str) -> Any:
    def pairs(items: list[tuple[str, Any]]) -> dict[str, Any]:
        result: dict[str, Any] = {}
        for key, value in items:
            if key in result:
                raise ValidationError(f"Duplicate JSON key: {key[:100]}")
            result[key] = value
        return result

    def constant(value: str) -> None:
        raise ValidationError(f"Non-finite JSON number: {value}")

    try:
        return json.loads(raw, object_pairs_hook=pairs, parse_constant=constant)
    except (json.JSONDecodeError, UnicodeDecodeError, RecursionError) as exc:
        raise ValidationError(f"Invalid JSON: {exc}") from exc


def read_json(path: Path) -> tuple[Any, str]:
    with path.open("rb") as handle:
        raw = handle.read(MAX_BYTES + 1)
    require(len(raw) <= MAX_BYTES, f"Input exceeds {MAX_BYTES} bytes")
    return unique_json(raw), hashlib.sha256(raw).hexdigest()


def write_json(path: Path, value: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, indent=2, ensure_ascii=False, sort_keys=True, allow_nan=False) + "\n", encoding="utf-8")


def known_fields(obj: dict[str, Any], allowed: set[str], where: str) -> None:
    unknown = set(obj) - allowed
    require(not unknown, f"{where} contains unknown fields: {', '.join(sorted(unknown))}")


def canonical_source(value: str) -> str:
    """Consolidate common bibliographic URL aliases without treating paths as case-insensitive."""
    parsed = urlsplit(value.strip())
    host = (parsed.hostname or "").casefold()
    path = unquote(parsed.path).rstrip("/")
    if host == "pubmed.ncbi.nlm.nih.gov" and re.fullmatch(r"/\d+", path):
        return "pmid:" + str(int(path[1:]))
    if host in {"doi.org", "dx.doi.org"}:
        return "doi:" + path.lstrip("/").casefold()
    query = sorted((key, item) for key, item in parse_qsl(parsed.query, keep_blank_values=True)
                   if not key.casefold().startswith("utm_") and key.casefold() not in {"fbclid", "gclid"})
    port = parsed.port
    netloc = host if port is None or port == 443 else f"{host}:{port}"
    return urlunsplit((parsed.scheme.casefold(), netloc, parsed.path.rstrip("/"), urlencode(query), ""))


def canonical_study(value: str) -> str:
    value = value.strip().casefold()
    if value.startswith(("https://", "http://")):
        try:
            return canonical_source(value)
        except ValueError:
            return value
    match = re.fullmatch(r"pmid\s*:\s*(\d+)", value)
    if match:
        return "pmid:" + str(int(match.group(1)))
    if value.startswith("doi:"):
        return "doi:" + value[4:].strip()
    if re.match(r"10\.\d{4,9}/", value):
        return "doi:" + value
    return value


def validate_evidence(bundle: Any) -> dict[str, Any]:
    require(isinstance(bundle, dict), "Evidence file must be an object")
    known_fields(bundle, {"schema_version", "title", "disease", "updated_at", "is_fixture", "candidates"}, "root")
    require(type(bundle.get("schema_version")) is int and bundle["schema_version"] == SCHEMA_VERSION, "schema_version must be 1")
    nonempty(bundle.get("title"), "title", 300)
    iso_date(bundle.get("updated_at"), "updated_at")
    require(type(bundle.get("is_fixture")) is bool, "is_fixture must be explicitly true or false")
    disease = bundle.get("disease")
    require(isinstance(disease, dict), "disease must be an object")
    known_fields(disease, {"id", "name"}, "disease")
    nonempty(disease.get("id"), "disease.id", 120)
    nonempty(disease.get("name"), "disease.name", 300)
    candidates = bundle.get("candidates")
    require(isinstance(candidates, list) and 0 < len(candidates) <= 1000, "candidates must contain 1–1000 records")
    candidate_ids: set[str] = set()
    for index, candidate in enumerate(candidates):
        label = f"candidates[{index}]"
        require(isinstance(candidate, dict), f"{label} must be an object")
        known_fields(candidate, {"id", "name", "approval", "evidence"}, label)
        candidate_id = nonempty(candidate.get("id"), f"{label}.id", 120)
        require(candidate_id.casefold() not in candidate_ids, f"Duplicate candidate id: {candidate_id}")
        candidate_ids.add(candidate_id.casefold())
        nonempty(candidate.get("name"), f"{label}.name", 300)
        approval = candidate.get("approval")
        require(isinstance(approval, dict), f"{label}.approval must be an object")
        known_fields(approval, {"status", "source_url", "checked_on", "reviewer", "approved_indication"}, f"{label}.approval")
        require(isinstance(approval.get("status"), str) and approval["status"] in {"unverified", "approved", "not_approved"}, f"{label}.approval.status is invalid")
        if approval["status"] == "approved":
            url = https_url(approval.get("source_url"), f"{label}.approval.source_url")
            host = urlsplit(url).hostname or ""
            require(host == "fda.gov" or host.endswith(".fda.gov"), f"{label}: US approval assertions require an FDA source URL")
            iso_date(approval.get("checked_on"), f"{label}.approval.checked_on")
            nonempty(approval.get("reviewer"), f"{label}.approval.reviewer", 200)
            nonempty(approval.get("approved_indication"), f"{label}.approval.approved_indication", 2000)
            require(not bundle["is_fixture"], "Synthetic fixtures must never assert FDA approval")
        evidence = candidate.get("evidence")
        require(isinstance(evidence, list) and len(evidence) <= 1000, f"{label}.evidence must be a list of at most 1000 records")
        source_identities: set[str] = set()
        for number, study in enumerate(evidence):
            location = f"{label}.evidence[{number}]"
            require(isinstance(study, dict), f"{location} must be an object")
            known_fields(study, {"study_id", "source_url", "title", "accessed_at", "model", "direction", "review_status", "reviewer", "mechanism", "target_id", "limitations"}, location)
            study_id = nonempty(study.get("study_id"), f"{location}.study_id", 300)
            source_url = https_url(study.get("source_url"), f"{location}.source_url")
            normalized_url = canonical_source(source_url)
            normalized_study = canonical_study(study_id)
            identities = {normalized_study, normalized_url}
            require(not identities.intersection(source_identities),
                    f"{location}: duplicate study or source URL; consolidate endpoints instead of counting the study twice")
            source_identities.update(identities)
            for field in ("title", "mechanism", "target_id", "limitations"):
                nonempty(study.get(field), f"{location}.{field}")
            iso_date(study.get("accessed_at"), f"{location}.accessed_at")
            require(isinstance(study.get("model"), str) and study["model"] in WEIGHTS, f"{location}.model is invalid")
            require(isinstance(study.get("direction"), str) and study["direction"] in SIGNS, f"{location}.direction is invalid")
            require(isinstance(study.get("review_status"), str) and study["review_status"] in {"reviewed", "pending"}, f"{location}.review_status is invalid")
            if study["review_status"] == "reviewed":
                nonempty(study.get("reviewer"), f"{location}.reviewer", 200)
    return bundle


def rank_evidence(bundle: dict[str, Any], input_sha256: str, approved_only: bool = False) -> dict[str, Any]:
    validate_evidence(bundle)
    ranked = []
    excluded = []
    for candidate in bundle["candidates"]:
        if approved_only and candidate["approval"]["status"] != "approved":
            excluded.append({"id": candidate["id"], "reason": "No documented US approval assertion"})
            continue
        studies = sorted(candidate["evidence"], key=lambda item: item["study_id"])
        reviewed = [study for study in studies if study["review_status"] == "reviewed"]
        contributions = [{"study_id": study["study_id"], "weight": WEIGHTS[study["model"]],
                          "direction": study["direction"], "value": WEIGHTS[study["model"]] * SIGNS[study["direction"]]}
                         for study in reviewed]
        human_contradiction = any(study["model"].startswith("human_") and study["direction"] == "contradicts" for study in reviewed)
        pending_human_contradiction = any(study["model"].startswith("human_") and study["direction"] == "contradicts"
                                          and study["review_status"] == "pending" for study in studies)
        ranked.append({
            **candidate, "evidence": studies,
            "review_score": sum(entry["value"] for entry in contributions),
            "score_contributions": contributions,
            "reviewed_studies": len(reviewed), "pending_studies": len(studies) - len(reviewed),
            "scoring_status": "scored" if reviewed else "not_scored",
            "human_contradiction": human_contradiction,
            "pending_human_contradiction": pending_human_contradiction,
            "regulatory_verification": "curator_assertion_only" if candidate["approval"]["status"] == "approved" else "held_for_approval_verification",
            "interpretation": ("Human evidence contains a reviewed contradiction; inspect the original trial and endpoints." if human_contradiction
                               else "Pending human evidence is marked contradictory; verify the extraction before scoring or drawing conclusions." if pending_human_contradiction
                               else "Evidence review is required; this score does not establish clinical benefit."),
        })
    ranked.sort(key=lambda entry: (-entry["review_score"], entry["id"]))
    for position, entry in enumerate(ranked, 1):
        entry["rank"] = position
    return {
        "schema_version": 1, "method_version": "evidence-review-v1", "title": bundle["title"],
        "disease": bundle["disease"], "updated_at": bundle["updated_at"], "is_fixture": bundle["is_fixture"],
        "input_sha256": input_sha256, "weights": WEIGHTS, "approved_only": approved_only,
        "status": "synthetic_demonstration" if bundle["is_fixture"] else "unvalidated_research_review",
        "limitations": LIMITATIONS, "candidates": ranked, "excluded_candidates": excluded,
        "human_contradiction_scope": "human_contradiction covers reviewed records only; pending_human_contradiction exposes unreviewed negative annotations",
    }


def pathway_graph(report: dict[str, Any]) -> dict[str, Any]:
    disease_id = "disease:" + report["disease"]["id"]
    nodes = {disease_id: {"id": disease_id, "label": report["disease"]["name"], "kind": "disease"}}
    edges = []
    for candidate in report["candidates"]:
        candidate_id = "candidate:" + candidate["id"]
        nodes[candidate_id] = {"id": candidate_id, "label": candidate["name"], "kind": "candidate"}
        for study in candidate["evidence"]:
            target = "target:" + study["target_id"]
            nodes[target] = {"id": target, "label": study["target_id"], "kind": "target_or_endpoint"}
            edges.append({"source": candidate_id, "target": target, "disease": disease_id,
                          "claim": study["mechanism"], "study_id": study["study_id"],
                          "source_url": study["source_url"], "direction": study["direction"],
                          "review_status": study["review_status"], "model": study["model"]})
    return {"schema_version": 1, "is_fixture": report["is_fixture"], "input_sha256": report["input_sha256"],
            "semantics": "Curator-asserted evidence links, not validated causal pathways.",
            "nodes": [nodes[key] for key in sorted(nodes)],
            "edges": sorted(edges, key=lambda item: (item["source"], item["study_id"]))}


def csv_safe(value: Any) -> str:
    text = str(value)
    # Spreadsheet apps may interpret leading whitespace then '=' as a formula.
    return "'" + text if text.lstrip().startswith(("=", "+", "-", "@")) else text


def md_text(value: Any) -> str:
    text = html.escape(str(value), quote=False).replace("\r", " ").replace("\n", " ")
    # Treat imported prose as text even in Markdown renderers that allow links/images.
    return re.sub(r"([\\`*_{}\[\]()#+.!|])", r"\\\1", text)


def export_report(report: dict[str, Any], output: Path) -> None:
    output.mkdir(parents=True, exist_ok=True)
    write_json(output / "ranked.json", report)
    write_json(output / "pathway-graph.json", pathway_graph(report))
    with (output / "ranked.csv").open("w", newline="", encoding="utf-8") as handle:
        writer = csv.writer(handle)
        writer.writerow(["rank", "candidate_id", "name", "review_score", "scoring_status", "reviewed_studies", "pending_studies", "human_contradiction", "pending_human_contradiction", "approval_status", "study_ids", "evidence_urls"])
        for candidate in report["candidates"]:
            writer.writerow([candidate["rank"], csv_safe(candidate["id"]), csv_safe(candidate["name"]),
                             candidate["review_score"], candidate["scoring_status"], candidate["reviewed_studies"], candidate["pending_studies"],
                             candidate["human_contradiction"], candidate["pending_human_contradiction"], candidate["approval"]["status"],
                             csv_safe(" ".join(study["study_id"] for study in candidate["evidence"])),
                             " ".join(study["source_url"] for study in candidate["evidence"])])
    lines = [f"# {md_text(report['title'])}", "", f"Status: **{report['status']}**. Updated: {report['updated_at']}.", "",
             "This is a queue for evidence review. Scores do not estimate treatment benefit or safety.", "",
             "| Rank | Candidate | Review score | Scoring status | Reviewed studies | Approval assertion | Reviewed human contradiction | Pending human contradiction |",
             "| --- | --- | ---: | --- | ---: | --- | --- | --- |"]
    for item in report["candidates"]:
        lines.append(f"| {item['rank']} | {md_text(item['name'])} | {item['review_score']} | {item['scoring_status']} | {item['reviewed_studies']} | {item['approval']['status']} | {item['human_contradiction']} | {item['pending_human_contradiction']} |")
    lines.extend(["", "## Method", "", f"Input SHA-256: `{report['input_sha256']}`.", "",
                  "Sum the declared model weight × direction for each unique reviewed study. Supports = +1; contradicts = −1; neutral = 0. Pending records contribute nothing. Ties use candidate ID. Review articles have weight zero to reduce double counting. These are arbitrary, disclosed weights, not a validated evidence-grading system.", "",
                  ", ".join(f"{key}: {value}" for key, value in WEIGHTS.items()) + ".", "", "## Limitations", ""])
    lines.extend("- " + limitation for limitation in report["limitations"])
    lines.extend(["", "## Evidence and provenance", ""])
    for item in report["candidates"]:
        lines.extend([f"### {md_text(item['name'])}", "", md_text(item["interpretation"]), ""])
        for study in item["evidence"]:
            lines.extend([f"- **{md_text(study['study_id'])}** — {md_text(study['title'])}. {study['model']}; {study['direction']}; {study['review_status']}. Source: <{study['source_url']}> (accessed {study['accessed_at']}).",
                          f"  Claim: {md_text(study['mechanism'])} Limitations: {md_text(study['limitations'])}"])
        lines.append("")
    if report["excluded_candidates"]:
        lines.extend(["## Excluded by approval filter", ""])
        lines.extend(f"- {md_text(item['id'])}: {item['reason']}." for item in report["excluded_candidates"])
    (output / "report.md").write_text("\n".join(lines) + "\n", encoding="utf-8")


def fetch_json(url: str, data: dict[str, Any] | None = None, attempts: int = 3) -> tuple[dict[str, Any], str]:
    """Bounded requests with no shell execution or interpreted response instructions."""
    body = None if data is None else json.dumps(data).encode("utf-8")
    headers = {"User-Agent": "ProjectLongtail/1.0 (+https://github.com/streamentry/ProjectLongtail)", "Accept": "application/json"}
    if body is not None:
        headers["Content-Type"] = "application/json"
    for attempt in range(attempts):
        try:
            with urlopen(Request(url, data=body, headers=headers), timeout=20) as response:
                raw = response.read(MAX_BYTES + 1)
            require(len(raw) <= MAX_BYTES, "Remote response exceeds maximum size")
            result = unique_json(raw)
            require(isinstance(result, dict), "Remote response must be a JSON object")
            return result, hashlib.sha256(raw).hexdigest()
        except HTTPError as exc:
            if exc.code not in {429, 500, 502, 503, 504} or attempt == attempts - 1:
                raise ValidationError(f"Remote service returned HTTP {exc.code}; no output was created") from exc
        except (URLError, TimeoutError, OSError) as exc:
            if attempt == attempts - 1:
                raise ValidationError("Remote service unavailable after bounded retries; inspect network access and retry") from exc
        time.sleep(min(2 ** attempt, 4))
    raise ValidationError("Remote request did not complete")


def import_pubmed(query: str, email: str, limit: int, output: Path) -> dict[str, Any]:
    nonempty(query, "query", 2000)
    require(re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", email) is not None, "Provide your developer contact email for NCBI")
    require(type(limit) is int and 1 <= limit <= 200, "PubMed limit must be 1–200")
    parameters = {"db": "pubmed", "tool": "ProjectLongtail", "email": email, "retmode": "json"}
    api_key = os.environ.get("NCBI_API_KEY")
    if api_key:
        parameters["api_key"] = api_key
    search, search_hash = fetch_json(NCBI + "esearch.fcgi?" + urlencode({**parameters, "term": query, "retmax": limit, "sort": "relevance"}))
    result = search.get("esearchresult")
    require(isinstance(result, dict) and not result.get("ERROR") and not result.get("errorlist"), "PubMed search failed or rejected part of the query")
    ids = result.get("idlist")
    require(isinstance(ids, list) and len(ids) <= limit and all(isinstance(item, str) and item.isdigit() for item in ids), "PubMed returned invalid identifiers")
    require(len(set(ids)) == len(ids), "PubMed returned duplicate identifiers")
    try:
        count = int(result["count"])
    except (KeyError, TypeError, ValueError) as exc:
        raise ValidationError("PubMed search did not include a valid count") from exc
    require(count >= len(ids), "PubMed search count is inconsistent")
    records = []
    summary_hash = None
    summary: dict[str, Any] = {}
    if ids:
        time.sleep(0.4)
        summary, summary_hash = fetch_json(NCBI + "esummary.fcgi?" + urlencode({**parameters, "id": ",".join(ids)}))
        document = summary.get("result")
        require(isinstance(document, dict), "PubMed summary did not return result records")
        for pmid in ids:
            item = document.get(pmid)
            require(isinstance(item, dict) and not item.get("error"), f"PubMed metadata missing for PMID {pmid}")
            title = nonempty(item.get("title"), f"PMID {pmid} title")
            article_ids = item.get("articleids", [])
            require(isinstance(article_ids, list) and all(isinstance(article, dict) for article in article_ids), f"PMID {pmid} identifiers are invalid")
            doi = next((value.get("value") for value in article_ids if value.get("idtype") == "doi"), None)
            records.append({"study_id": "PMID:" + pmid, "title": title, "journal": item.get("fulljournalname"),
                            "publication_date": item.get("pubdate"), "doi": doi,
                            "source_url": f"https://pubmed.ncbi.nlm.nih.gov/{pmid}/", "review_status": "pending"})
    accessed_at = datetime.now(timezone.utc).isoformat(timespec="seconds")
    report = {"schema_version": 1, "source": "NCBI PubMed E-utilities", "query": query, "retrieved_at": accessed_at,
              "total_results": count, "retrieved_count": len(records), "limit": limit, "truncated": len(records) < count,
              "complete": len(records) == count, "records": records,
              "provenance": {"search_sha256": search_hash, "summary_sha256": summary_hash,
                             "search_endpoint": NCBI + "esearch.fcgi", "summary_endpoint": NCBI + "esummary.fcgi"},
              "limitations": ["Metadata retrieval is not evidence review or a systematic review.", "Abstracts and full texts are not copied; consult original publications.", "Source content retains its original rights: https://www.ncbi.nlm.nih.gov/About/disclaimer.html"]}
    output.mkdir(parents=True, exist_ok=True)
    write_json(output / "pubmed.json", report)
    # Metadata is retained for reproducibility; credentials/contact query parameters are never written.
    write_json(output / "pubmed-search.json", search)
    write_json(output / "pubmed-summary.json", summary)
    return report


def import_targets(disease_id: str, limit: int, output: Path) -> dict[str, Any]:
    require(re.fullmatch(r"[A-Za-z][A-Za-z0-9]*_[A-Za-z0-9]+", disease_id) is not None, "Use an ontology ID such as MONDO_0005301")
    require(type(limit) is int and 1 <= limit <= 500, "Open Targets limit must be 1–500")
    variables = {"efoId": disease_id, "page": {"index": 0, "size": limit}}
    response, response_hash = fetch_json(TARGETS_ENDPOINT, {"query": TARGETS_QUERY, "variables": variables})
    require(not response.get("errors"), "Open Targets returned GraphQL errors; no partial data will be accepted")
    data = response.get("data")
    disease = data.get("disease") if isinstance(data, dict) else None
    require(isinstance(disease, dict), "Disease not found in Open Targets")
    require(disease.get("id") == disease_id, "Open Targets returned a different disease")
    nonempty(disease.get("name"), "Open Targets disease name")
    associations = disease.get("associatedTargets")
    require(isinstance(associations, dict), "Open Targets association page is missing")
    count, rows = associations.get("count"), associations.get("rows")
    require(type(count) is int and count >= 0, "Open Targets count is invalid")
    require(isinstance(rows, list) and len(rows) <= limit and len(rows) <= count, "Open Targets rows are invalid")
    seen: set[str] = set()
    for item in rows:
        require(isinstance(item, dict) and isinstance(item.get("target"), dict), "Open Targets target record is invalid")
        target = item["target"]
        target_id = nonempty(target.get("id"), "target.id")
        nonempty(target.get("approvedSymbol"), "target.approvedSymbol")
        require(target_id not in seen, "Open Targets returned duplicate targets")
        seen.add(target_id)
        score = item.get("score")
        require(type(score) in {int, float} and math.isfinite(score) and 0 <= score <= 1, "Open Targets score must be finite and between 0 and 1")
        require(isinstance(item.get("datasourceScores"), list), "Open Targets datasource scores are missing")
        for datasource in item["datasourceScores"]:
            require(isinstance(datasource, dict), "Open Targets datasource record is invalid")
            nonempty(datasource.get("id"), "datasource.id")
            source_score = datasource.get("score")
            require(type(source_score) in {int, float} and math.isfinite(source_score) and 0 <= source_score <= 1,
                    "Open Targets datasource score must be finite and between 0 and 1")
    report = {"schema_version": 1, "source": "Open Targets Platform", "release": "26.12", "endpoint": TARGETS_ENDPOINT,
              "retrieved_at": datetime.now(timezone.utc).isoformat(timespec="seconds"), "query": TARGETS_QUERY, "variables": variables,
              "response_sha256": response_hash, "disease": {"id": disease_id, "name": disease["name"]},
              "total_results": count, "retrieved_count": len(rows), "truncated": len(rows) < count,
              "complete": len(rows) == count, "rows": rows,
              "limitations": ["Association scores are not drug efficacy, causal effects, or regulatory approval.", "This bounded first page is a discovery snapshot, not a full disease export.", "Pinned data release 26.12; record new snapshots explicitly when migrating versions."]}
    output.mkdir(parents=True, exist_ok=True)
    write_json(output / "targets.json", report)
    write_json(output / "targets-response.json", response)
    return report


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    ranking = commands.add_parser("rank", help="Validate and rank curator-reviewed evidence")
    ranking.add_argument("input", type=Path)
    ranking.add_argument("--output", type=Path, required=True)
    ranking.add_argument("--approved-only", action="store_true", help="Keep only candidates with a documented US approval assertion; not independently verified")
    pubmed = commands.add_parser("pubmed", help="Retrieve a bounded PubMed metadata snapshot")
    pubmed.add_argument("--query", required=True)
    pubmed.add_argument("--email", required=True, help="Your developer contact address, sent only to NCBI")
    pubmed.add_argument("--limit", type=int, default=50)
    pubmed.add_argument("--output", type=Path, required=True)
    targets = commands.add_parser("targets", help="Retrieve a bounded Open Targets 26.12 association snapshot")
    targets.add_argument("--disease-id", required=True)
    targets.add_argument("--limit", type=int, default=50)
    targets.add_argument("--output", type=Path, required=True)
    args = parser.parse_args(argv)
    try:
        if args.command == "rank":
            bundle, digest = read_json(args.input)
            result = rank_evidence(bundle, digest, args.approved_only)
            export_report(result, args.output)
            print(f"Wrote {len(result['candidates'])} evidence-review records to {args.output}; status={result['status']}")
        elif args.command == "pubmed":
            result = import_pubmed(args.query, args.email, args.limit, args.output)
            print(f"Retrieved {result['retrieved_count']} of {result['total_results']} PubMed metadata records; truncated={result['truncated']}")
        else:
            result = import_targets(args.disease_id, args.limit, args.output)
            print(f"Retrieved {result['retrieved_count']} of {result['total_results']} target associations; truncated={result['truncated']}")
        return 0
    except (ValidationError, OSError) as exc:
        print(f"error: {exc}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
