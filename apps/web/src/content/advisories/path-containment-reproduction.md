---
title: "A path prefix is not a containment check"
description: "A local reproduction showing why string-prefix validation can accept a sibling directory, plus a minimal fixed fixture and a bounded static triage tool."
published: "2026-12-12"
updated: "2026-12-12"
authors:
  - name: Project Longtail
summary:
  - "A filename can share a directory's string prefix without being inside that directory."
  - "The included toy fixture reproduces the mistake locally and demonstrates a path-aware containment check."
  - "This is a defensive reproduction and workflow demonstration, not a CVE or a claim about an external project's security."
status: reproduced
reproduction:
  command: python3 tracks/03-upstream/reproduce.py
  expected: "The unsafe fixture accepts out-of-root paths; the fixed fixture rejects them while accepting legitimate paths."
tags: [path traversal, Python, reproducibility, defensive security]
affected: Project Longtail synthetic path-containment fixture only
subject: owned-fixture
severity: informational
citations:
  - id: source
    title: Upstream scanner and vulnerable/fixed local fixtures
    url: https://github.com/streamentry/ProjectLongtail/tree/main/tracks/03-upstream
    accessed: "2026-12-12"
  - id: pathlib
    title: Python pathlib documentation
    url: https://docs.python.org/3/library/pathlib.html
    accessed: "2026-12-12"
limitations:
  - "The reproduced bug exists only in the bundled demonstration fixture; no external package is implicated."
  - "The scanner flags syntax patterns without data-flow analysis and can produce false positives and false negatives."
  - "Resolving a path does not by itself prevent filesystem races in a hostile concurrently modified directory."
---

## The failure

Suppose an allowed directory ends in `documents`. A sibling called `documents-private` shares that string prefix. Checking `str(candidate).startswith(str(root))` therefore cannot establish directory membership.

The fixture demonstrates this using temporary directories and harmless local files. It runs entirely on your machine and does not contact a target service.

## Reproduce the vulnerable and fixed behavior

```sh
python3 tracks/03-upstream/reproduce.py
```

The command must demonstrate the unsafe acceptance and the fixed rejection. The test suite also covers a legitimate path, parent traversal, and relevant edge cases. A passing test here establishes the behavior of this fixture; it says nothing about another repository unless the same issue is independently reproduced there.

## Triage a local checkout

```sh
python3 tracks/03-upstream/audit.py scan tracks/03-upstream/fixtures --output reports/upstream.json
```

The static scanner parses Python source without executing it. Findings include rule identifiers and source locations so a reviewer can inspect the surrounding code. A finding is a question to investigate, not a vulnerability verdict.

## From finding to a useful patch

Write down the input boundary, caller permissions, affected version, and reachable behavior. Reduce the issue to a local reproduction. Add the smallest fix that rejects the bad case while retaining the legitimate one. Only then prepare a report with the reproduction, patch, tests, and remaining assumptions.

Use the project's own private reporting route for a suspected security issue. Publicly posting an unverified exploit or assigning a made-up CVE adds risk and noise. This release has no claimed upstream acceptance and no issued CVE.

## Methodology and limitations

Path-aware checking is stronger than comparing strings, but the security boundary depends on the filesystem and the operation that follows. Resolve and containment checks are not a complete solution to symlink races. The toy fix assumes a trusted, stable directory; a hostile multi-user filesystem needs an operation-level design.

The scanner covers a small set of recognizable patterns. It does not understand all wrappers, aliases, control flow, frameworks, or dynamic code. Keep its output alongside manual triage notes and a reproducible test.
