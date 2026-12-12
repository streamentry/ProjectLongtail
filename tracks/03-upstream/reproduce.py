#!/usr/bin/env python3
"""Deterministic local regression corpus for the owned path-containment toy fixture."""

from __future__ import annotations

import argparse
import importlib.util
import json
from pathlib import Path
import random
import tempfile


def reproduce(seed: int = 1367, cases: int = 250) -> dict:
    if not 1 <= cases <= 10000:
        raise ValueError("cases must be 1–10000")
    fixture_path = Path(__file__).parent / "fixtures" / "path_guard.py"
    spec = importlib.util.spec_from_file_location("longtail_owned_path_fixture", fixture_path)
    fixture = importlib.util.module_from_spec(spec)
    assert spec.loader is not None
    spec.loader.exec_module(fixture)
    rng = random.Random(seed)
    results = []
    with tempfile.TemporaryDirectory(prefix="longtail-owned-fixture-") as temporary:
        base = Path(temporary)
        root = base / "data"
        root.mkdir()
        outside = base / "data-backup"
        outside.mkdir()
        (root / "sample.txt").write_text("owned test data", encoding="utf-8")
        (outside / "sample.txt").write_text("owned sibling test data", encoding="utf-8")
        fixed_cases = [("sample.txt", True, "inside file"), (".", True, "root itself"),
                       ("../data-backup/sample.txt", False, "same-prefix sibling"),
                       (str(outside / "sample.txt"), False, "absolute outside path"),
                       ("../unrelated/sample.txt", False, "parent traversal"),
                       ("../data/sample.txt", True, "normalizes inside root")]
        symlink_tested = False
        try:
            (root / "link").symlink_to(outside, target_is_directory=True)
            fixed_cases.append(("link/sample.txt", False, "symlink outside root"))
            symlink_tested = True
        except (OSError, NotImplementedError):
            pass
        for index in range(cases):
            suffix = "".join(rng.choice("abcdef0123456789") for _ in range(12))
            fixed_cases.append(("../data-" + suffix + "/file.txt", False, "generated same-prefix sibling"))
            fixed_cases.append(("nested/" + suffix + "/file.txt", True, "generated inside path"))
        for path, expected, label in fixed_cases:
            before = fixture.vulnerable_contains(root, path)
            after = fixture.fixed_contains(root, path)
            results.append({"case": label, "expected": expected, "vulnerable_result": before, "fixed_result": after})
    regressions = [item for item in results if item["fixed_result"] != item["expected"]]
    reproduced = sum(item["vulnerable_result"] != item["expected"] for item in results)
    return {"schema_version": 1, "status": "owned_synthetic_fixture", "seed": seed,
            "cases": len(results), "vulnerable_failures_reproduced": reproduced,
            "fixed_regressions": len(regressions), "passed": reproduced > 0 and not regressions,
            "symlink_case_tested": symlink_tested,
            "limitations": ["All files exist only in a disposable directory created by this program.",
                            "This demonstrates a class of bug in owned toy code, not a vulnerability in an upstream project.",
                            "The fixed guard models path validation only; concurrent filesystem changes and atomic file opening are outside its scope.",
                            "Generated cases use a fixed seed and native filesystem semantics; this is a regression corpus, not exhaustive fuzzing."],
            "named_cases": results[:7 if symlink_tested else 6]}


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path)
    parser.add_argument("--seed", type=int, default=1367)
    parser.add_argument("--cases", type=int, default=250)
    args = parser.parse_args()
    try:
        result = reproduce(args.seed, args.cases)
    except (ValueError, OSError) as exc:
        parser.error(str(exc))
    text = json.dumps(result, indent=2, sort_keys=True) + "\n"
    if args.output:
        args.output.parent.mkdir(parents=True, exist_ok=True)
        args.output.write_text(text, encoding="utf-8")
    print(text, end="")
    return 0 if result["passed"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
