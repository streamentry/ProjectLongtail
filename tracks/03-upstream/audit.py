#!/usr/bin/env python3
"""Non-executing Python AST triage. Findings are review prompts, not vulnerabilities."""

from __future__ import annotations

import argparse
import ast
import hashlib
import io
import json
import os
from pathlib import Path
import sys
import tokenize
from typing import Any
from urllib.parse import quote

VERSION = "1.0.0"
SKIP_DIRS = {".git", "node_modules", ".venv", "venv", "__pycache__", "dist", "build"}
MAX_FILE_BYTES = 1_000_000
RULES = {
    "LT-PY-001": {"name": "DynamicCode", "level": "warning", "description": "Dynamic eval/exec may execute untrusted input. Trace the input and replace with data parsing or explicit dispatch.", "helpUri": "https://docs.python.org/3/library/functions.html#eval"},
    "LT-PY-002": {"name": "ShellExecution", "level": "warning", "description": "A subprocess uses shell=True. Trace the command; prefer an argument list with shell=False when possible.", "helpUri": "https://docs.python.org/3/library/subprocess.html#security-considerations"},
    "LT-PY-003": {"name": "PickleDeserialization", "level": "warning", "description": "Pickle deserialization can execute code. Confirm that data is trusted and authenticated or use a constrained format.", "helpUri": "https://docs.python.org/3/library/pickle.html"},
    "LT-PY-004": {"name": "InsecureTemporaryName", "level": "warning", "description": "tempfile.mktemp creates a name without securely creating a file. Prefer NamedTemporaryFile or mkstemp.", "helpUri": "https://docs.python.org/3/library/tempfile.html#tempfile.mktemp"},
    "LT-PY-005": {"name": "TLSVerificationDisabled", "level": "warning", "description": "A requests call explicitly disables TLS certificate verification. Inspect the trust boundary and restore verification.", "helpUri": "https://requests.readthedocs.io/en/latest/user/advanced/#ssl-cert-verification"},
    "LT-PY-006": {"name": "ShellCommand", "level": "warning", "description": "os.system or os.popen invokes a command shell. Trace interpolated input and prefer an argument-vector subprocess API.", "helpUri": "https://docs.python.org/3/library/os.html#os.system"},
}


def call_name(node: ast.AST, aliases: dict[str, str]) -> str:
    if isinstance(node, ast.Name):
        return aliases.get(node.id, node.id)
    if isinstance(node, ast.Attribute):
        parent = call_name(node.value, aliases)
        return parent + "." + node.attr if parent else ""
    return ""


def analyze(source: str, filename: str = "input.py") -> list[dict[str, Any]]:
    tree = ast.parse(source, filename=filename)
    aliases: dict[str, str] = {}
    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            for alias in node.names:
                aliases[alias.asname or alias.name.split(".")[0]] = alias.name if alias.asname else alias.name.split(".")[0]
        elif isinstance(node, ast.ImportFrom) and node.module:
            for alias in node.names:
                aliases[alias.asname or alias.name] = node.module + "." + alias.name
    findings = []
    lines = source.splitlines()
    for node in ast.walk(tree):
        if not isinstance(node, ast.Call):
            continue
        name = call_name(node.func, aliases)
        keywords = {keyword.arg: keyword.value for keyword in node.keywords}
        rule = None
        if name in {"eval", "exec", "builtins.eval", "builtins.exec"}:
            rule = "LT-PY-001"
        elif name in {"subprocess.run", "subprocess.call", "subprocess.check_call", "subprocess.check_output", "subprocess.Popen"}:
            value = keywords.get("shell")
            if isinstance(value, ast.Constant) and value.value is True:
                rule = "LT-PY-002"
        elif name in {"pickle.load", "pickle.loads", "_pickle.load", "_pickle.loads"}:
            rule = "LT-PY-003"
        elif name == "tempfile.mktemp":
            rule = "LT-PY-004"
        elif name in {"requests.get", "requests.post", "requests.put", "requests.patch", "requests.delete", "requests.head", "requests.options", "requests.request"}:
            value = keywords.get("verify")
            if isinstance(value, ast.Constant) and value.value is False:
                rule = "LT-PY-005"
        elif name in {"os.system", "os.popen"}:
            rule = "LT-PY-006"
        if rule:
            # Fingerprints depend on the matched line, not the absolute checkout path.
            source_line = lines[node.lineno - 1]
            snippet_hash = hashlib.sha256(source_line.strip().encode("utf-8")).hexdigest()[:16]
            column = len(source_line.encode("utf-8")[:node.col_offset].decode("utf-8")) + 1
            findings.append({"rule_id": rule, "level": RULES[rule]["level"], "path": filename,
                             "line": node.lineno, "column": column,
                             "call": name, "message": RULES[rule]["description"],
                             "fingerprint": hashlib.sha256(f"{rule}:{filename}:{snippet_hash}:{node.lineno}:{column}".encode()).hexdigest(),
                             "status": "needs_manual_triage"})
    return sorted(findings, key=lambda item: (item["path"], item["line"], item["column"], item["rule_id"]))


def scan(root: Path, max_files: int = 5000) -> dict[str, Any]:
    if not root.exists() or root.is_symlink():
        raise ValueError("Scan target must be an existing non-symlink file or directory")
    if max_files < 1 or max_files > 100_000:
        raise ValueError("max_files must be 1–100000")
    root = root.resolve()
    base = root if root.is_dir() else root.parent
    paths: list[Path] = []
    ignored: list[dict[str, str]] = []
    errors: list[dict[str, str]] = []
    truncated = False

    def walk_error(exc: OSError) -> None:
        errors.append({"path": str(exc.filename or root), "reason": type(exc).__name__, "message": str(exc)[:500]})

    if root.is_file():
        if root.suffix != ".py":
            raise ValueError("A single-file target must be a Python .py file")
        paths = [root]
    else:
        for directory, dirs, files in os.walk(root, followlinks=False, onerror=walk_error):
            retained = []
            for name in dirs:
                path = Path(directory) / name
                if name in SKIP_DIRS:
                    continue
                if path.is_symlink():
                    ignored.append({"path": path.relative_to(base).as_posix(), "reason": "Symlink directories are not followed"})
                else:
                    retained.append(name)
            dirs[:] = sorted(retained)
            for name in sorted(files):
                if name.endswith(".py"):
                    paths.append(Path(directory) / name)
                    if len(paths) > max_files:
                        truncated = True
                        break
            if truncated:
                break
    findings = []
    scanned = []
    for path in paths[:max_files]:
        relative = path.relative_to(base).as_posix()
        try:
            if path.is_symlink():
                ignored.append({"path": relative, "reason": "Symlink files are not followed"})
                continue
            if path.stat().st_size > MAX_FILE_BYTES:
                ignored.append({"path": relative, "reason": "File exceeds 1 MB analysis limit"})
                continue
            with path.open("rb") as handle:
                raw = handle.read(MAX_FILE_BYTES + 1)
            if len(raw) > MAX_FILE_BYTES:
                ignored.append({"path": relative, "reason": "File exceeds 1 MB analysis limit"})
                continue
            # Respect Python source encodings while analyzing exactly the hashed bytes.
            encoding, _ = tokenize.detect_encoding(io.BytesIO(raw).readline)
            source = raw.decode(encoding)
            if len(source) > MAX_FILE_BYTES:
                ignored.append({"path": relative, "reason": "Decoded source exceeds analysis limit"})
                continue
            findings.extend(analyze(source, relative))
            scanned.append({"path": relative, "sha256": hashlib.sha256(raw).hexdigest()})
        except (OSError, UnicodeError, SyntaxError, RecursionError, ValueError) as exc:
            errors.append({"path": relative, "reason": type(exc).__name__, "message": str(exc)[:500]})
    return {"schema_version": 1, "tool": "Longtail Upstream AST triage", "version": VERSION,
            "status": "triage_only", "complete": not truncated and not errors and not ignored,
            "truncated": truncated, "scanned_files": scanned, "ignored_files": ignored, "errors": errors,
            "excluded_directory_names": sorted(SKIP_DIRS),
            "findings": sorted(findings, key=lambda item: (item["path"], item["line"], item["rule_id"])),
            "summary": {"scanned": len(scanned), "findings": len(findings), "errors": len(errors), "ignored": len(ignored)},
            "limitations": ["Pattern matches are not proof of exploitable vulnerabilities or assigned severity.",
                            "No code is imported or executed. There is no data-flow, control-flow, scope-aware alias, dynamic dispatch, or dependency analysis.",
                            "Shadowed imports and functions can cause false positives; indirect calls, kwargs, session methods, and dynamic aliases can evade rules.",
                            "Only Python files are scanned. Common build, dependency, and virtualenv directories are excluded; symlinks and files over 1 MB are skipped.",
                            "No findings does not establish security. Establish reachability, trust boundaries, and a minimal authorized reproducer before disclosure."]}


def sarif(report: dict[str, Any]) -> dict[str, Any]:
    return {"$schema": "https://json.schemastore.org/sarif-2.1.0.json", "version": "2.1.0", "runs": [{
        "tool": {"driver": {"name": "Longtail Upstream", "version": VERSION,
                            "rules": [{"id": key, "name": rule["name"], "shortDescription": {"text": rule["description"]}, "helpUri": rule["helpUri"]} for key, rule in sorted(RULES.items())]}},
        "invocations": [{"executionSuccessful": report["complete"],
                         "toolExecutionNotifications": [{"level": "warning", "message": {"text": item["message"]}} for item in report["errors"]]}],
        "results": [{"ruleId": finding["rule_id"], "level": finding["level"], "message": {"text": finding["message"]},
                     "partialFingerprints": {"longtailFingerprint/v1": finding["fingerprint"]},
                     "locations": [{"physicalLocation": {"artifactLocation": {"uri": quote(finding["path"], safe="/")},
                                                          "region": {"startLine": finding["line"], "startColumn": finding["column"]}}}]} for finding in report["findings"]],
        "properties": {"triageOnly": True, "complete": report["complete"], "limitations": report["limitations"]},
    }]}


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="command", required=True)
    command = sub.add_parser("scan", help="Read local Python source without executing it")
    command.add_argument("path", type=Path)
    command.add_argument("--output", type=Path, required=True)
    command.add_argument("--format", choices=["json", "sarif"], default="json")
    command.add_argument("--max-files", type=int, default=5000)
    command.add_argument("--fail-on-findings", action="store_true", help="Exit 1 for triage findings, rather than treating them as proof of failure")
    args = parser.parse_args(argv)
    try:
        report = scan(args.path, args.max_files)
        result = sarif(report) if args.format == "sarif" else report
        args.output.parent.mkdir(parents=True, exist_ok=True)
        args.output.write_text(json.dumps(result, indent=2, sort_keys=True, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Scanned {report['summary']['scanned']} files; {report['summary']['findings']} triage findings; complete={report['complete']}")
        if not report["complete"]:
            return 2
        return 1 if args.fail_on_findings and report["findings"] else 0
    except (OSError, ValueError) as exc:
        print(f"error: {exc}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
