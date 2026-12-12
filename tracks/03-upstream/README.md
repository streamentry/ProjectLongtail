# Upstream: reproducible triage and minimal regression cases

Two usable, standard-library Python tools: a non-executing AST triage scanner for local Python source and a deterministic regression corpus for an owned path-containment fixture. Python 3.10+; no pip dependencies.

The track includes an owned security teaching fixture and a locally verified
[Vite robustness contribution](contributions/vite-network-interfaces/README.md).
The Vite packet contains a minimal patch, regression tests, before/after evidence,
and a duplicate-work check. It is prepared and unsubmitted; it establishes no
security vulnerability and no accepted upstream contribution. **No CVEs or
maintainer-merged security patches are claimed.**

The toy example demonstrates a failing case and a narrow correction. External
impact is recorded only when the corresponding report or accepted patch exists.

## Scan a local repository

```sh
python3 tracks/03-upstream/audit.py scan /path/to/local/repository \
  --output /tmp/longtail-triage.json

python3 tracks/03-upstream/audit.py scan /path/to/local/repository \
  --format sarif \
  --output /tmp/longtail-triage.sarif

python3 tracks/03-upstream/audit.py scan tracks/03-upstream/fixtures \
  --output /tmp/longtail-owned-fixture-triage.json
```

Only source text is read. No scanned module is imported, executed, installed, or contacted over a network. Output records include relative paths, line/column, stable fingerprints, content hashes, rule references, and an explicit `needs_manual_triage` status. Source lines are not copied into the report, reducing accidental disclosure of embedded secrets.

The final command scans the owned `unsafe_patterns.py` fixture. Its intentionally unsafe functions are never called; they produce two informational review prompts (LT-PY-001 and LT-PY-002). This checks that the scanner recognizes real source patterns without executing them. Do not import or run the fixture functions.

| Rule | Pattern | What the reviewer must establish |
| --- | --- | --- |
| LT-PY-001 | `eval` / `exec` | Whether attacker-controlled data can reach executable interpretation |
| LT-PY-002 | `subprocess` with literal `shell=True` | Whether command construction can cross a shell trust boundary |
| LT-PY-003 | `pickle.load` / `pickle.loads` | Whether deserialized data can come from an untrusted origin |
| LT-PY-004 | `tempfile.mktemp` | Whether insecure temporary-name creation creates a reachable race |
| LT-PY-005 | Top-level `requests` call with literal `verify=False` | Whether verification is disabled on a real remote connection |
| LT-PY-006 | `os.system` / `os.popen` | Whether untrusted input can reach shell syntax |

A match is a **review prompt, not a confirmed vulnerability or severity assignment**. Import aliases are resolved heuristically. There is no scope-aware alias analysis, taint/data-flow analysis, dependency analysis, dynamic dispatch resolution, or interprocedural reasoning. Shadowing can cause false positives; indirect calls, dynamically passed kwargs, and session methods can cause false negatives. A zero-finding report does not establish security.

The scanner skips symlinked files, dependency/build/virtualenv directories, and files larger than 1 MB. It analyzes at most 5,000 Python files by default (`--max-files` can set a bounded value up to 100,000). Errors, skipped source files, and truncation are disclosed. Standard excluded directories are outside the declared scan scope.

Exit codes:

- `0`: analysis completed; triage findings may still exist.
- `1`: completed with findings and `--fail-on-findings` was requested.
- `2`: invalid input, parse/read failure, skipped oversized/symlink source, or truncated analysis. JSON/SARIF retains what was safely analyzed when a partial scan exists.

## Reproduce the owned path-containment example

```sh
python3 tracks/03-upstream/reproduce.py \
  --output /tmp/longtail-path-guard.json

python3 -m unittest discover -s tests/python -v
```

The program creates its own disposable directory with `data/` and `data-backup/`. An intentionally vulnerable string-prefix check allows `../data-backup/sample.txt`: the sibling name starts with the allowed directory's name, but is outside that directory. The correction resolves paths and compares their components using `Path.relative_to`.

All paths and files in the reproducer are created by the program. It never accesses a real system secret, external target, or user repository. Six named cases, an optional symlink case, and 500 generated cases test normal paths, normalization, traversal, same-prefix siblings, and absolute paths. Default seed: 1367. On the verified Linux run, all **507 fixed cases passed** and the deliberately vulnerable guard failed **253** of them. The [recorded result](../../data/upstream/path-guard-regression.json) states its fixture status and limits. A platform without symlink support runs 506 cases and explicitly reports the omission.

This is a deterministic regression corpus, not exhaustive fuzzing. It uses the current platform's path semantics. The corrected fixture is **not a production secure-file-opening API**: a concurrent attacker could change filesystem state after validation. A real file server needs an OS-appropriate atomic open/descriptor strategy and a separately reviewed threat model. Read the [Python path resolution documentation](https://docs.python.org/3/library/pathlib.html#pathlib.Path.resolve).

The AST scanner does not detect this path-prefix bug; these tools cover complementary parts of a review workflow.

## Workflow for a genuine upstream contribution

1. Choose a repository and inspect its security policy, supported versions, tests, and contribution process. Work only on local code or explicitly authorized systems.
2. Record the exact commit, environment, rule trigger, and boundary where an untrusted input reaches a sensitive operation.
3. Reduce the candidate to the smallest owned reproducer. Include normal behavior and a regression that fails before the proposed change.
4. Make a narrow correction, document compatibility tradeoffs, and run the repository's required checks. A scanner score is not a substitute for a reachable test.
5. Use the maintainer's private reporting channel for a real undisclosed vulnerability. Do not publish a public exploit, assign an invented CVE, or claim acceptance without evidence.
6. Track status as `triage`, `confirmed locally`, `reported privately`, `patch proposed`, and `merged` only when the corresponding artifact exists.

The project does not send reports, open external issues, or contact maintainers automatically. Reporting needs task-specific authorization and the relevant repository policy.

## Primary references

- [Python subprocess security considerations](https://docs.python.org/3/library/subprocess.html#security-considerations)
- [Python pickle security warning](https://docs.python.org/3/library/pickle.html)
- [Python tempfile.mktemp documentation](https://docs.python.org/3/library/tempfile.html#tempfile.mktemp)
- [Requests TLS certificate verification](https://requests.readthedocs.io/en/latest/user/advanced/#ssl-cert-verification)
- [Python pathlib resolution and path components](https://docs.python.org/3/library/pathlib.html)

Code follows the repository code license; project-authored regression results follow the research/data license.
