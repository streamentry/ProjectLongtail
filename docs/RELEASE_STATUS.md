# v0.1.0 release status

Verification date: **2026-12-12**.

This is the historical v0.1.0 engineering record. Continued work and external
completion criteria are tracked in [mission status](MISSION_STATUS.md).

This is the first complete **repository release**: a deployable publishing site,
a functioning offline utility, reproducible research/security workflows, and
automated release checks. Production deployment is intentionally deferred by
the project owner. The original brief's 12-month impact goals remain external
outcomes to earn; they are not implied by a passing build.

## Delivered scope

| Requirement | Implementation |
| --- | --- |
| Astro publishing platform | 12 generated HTML pages: home, about, methodology, searchable library, three track indexes, four articles, and 404; plus PocketField's standalone app. |
| Content contracts | Validated dates, authors, three-statement summaries, citations, limitations, licenses, datasets, review and reproduction metadata. |
| SEO and machine retrieval | Canonicals, social tags, 1200×630 PNG cards, sitemaps with article dates, crawler policy, JSON-LD, JSON catalog, llms index and full-text compilation. |
| Citation and provenance | Source references, APA-style citation text, copyable BibTeX with fallback, raw data links, and checked SHA-256 values. |
| Offlabel | PubMed/Open Targets metadata intake, validated evidence, reviewed/pending distinction, deterministic queue, JSON/CSV/Markdown/pathway-graph exports. |
| PocketField | EN/VI notes and supplies, edits, search/filter, completion, JSON merge/backups, safe CSV, deletion undo, local persistence, offline reload/write, recovery states. |
| Upstream | Bounded non-executing Python AST triage, JSON/SARIF export, and a local vulnerable/fixed path-containment regression corpus. |
| Delivery | Pinned npm lockfile, CI workflows, licenses, contribution and security guidance, current deployment/rollback runbook, configurable root/subpath builds. |

## Verification evidence

| Check | Observed result |
| --- | --- |
| Astro diagnostics | 0 errors, 0 warnings, 0 hints. |
| Node unit tests | 20 passed: 8 publication/MDX tests and 12 PocketField model tests. |
| Python tests | 37 passed, using local fixtures and simulated transport. |
| Desktop/mobile site checks | 30 passed, including WCAG axe checks, layout width, navigation, filtering, citation fallback, no-JavaScript reading, and HTTP 404. |
| PocketField browser workflow | Passed real offline reload/write, nested base, CRUD, JSON/CSV, Vietnamese persistence, mobile, corruption, quota, and multi-tab cases. |
| Static artifact validator | 12 pages and four catalog entries; local links/fragments, JSON-LD, dates, dataset checksums, PNG dimensions, sitemap and discovery consistency passed. |
| HTML + CSS budget | Every research/site page under 50 KiB uncompressed, with the largest approximately 40 KiB. |
| Root and subpath configuration | Built and validated at a custom example origin with `/` and at the default GitHub-shaped `/ProjectLongtail` path. Neither test implies a live deployment. |
| Lighthouse | Home, CMT1A article, and PocketField: 100 performance, 100 accessibility, 100 best practices, 100 SEO in the recorded local mobile lab run. |
| Production dependency audit | No reported vulnerabilities after the scoped parser update described in DEPENDENCIES.md. |
| Path containment reproduction | 507 cases; 253 failures in the intentionally vulnerable guard, zero in the fixed guard. |
| Static scanner example | Two triage prompts in the explicitly unsafe local scanner fixture. |

The local browser run used Chromium 158 from a packaged test runtime because
the environment could not download Playwright's standard Chromium. CI installs
the browser associated with the pinned Playwright version. Lighthouse numbers
are **lab measurements**, not field Core Web Vitals, ranking evidence, a full
accessibility audit, or proof of usability on every device.

The [recorded Lighthouse summary](verification/lighthouse-summary.json) is kept
with this release. CI produces complete browser and Lighthouse reports as
workflow artifacts. The GitHub PR/check history records remote CI outcomes;
local results here do not claim a remote workflow ran before it actually did.

## Review corrections included

Independent software review found and fixed a future-timestamp backup merge
bug, preservation of conflicting same-timestamp records, missing offline checks
in the integrated command, software/documentation license confusion, invalid
Schema.org property placement, external-dataset validation, and local checksum
enforcement. Browser checks found and fixed contrast/cascade issues. A scoped
dependency update addresses the known production CSS-parser advisories.

This was software and source-consistency review, **not independent clinical
expert review**. Both real trial annotations deliberately remain pending.

## External outcomes still to establish

| Original outcome | Current evidence | Completion evidence needed |
| --- | --- | --- |
| Lab/foundation reviews a rare-disease candidate | No external review; selected negative-evidence audit only | Identifiable reviewer, dated review artifact, scope and response. |
| Five accepted security patches | No claimed upstream acceptance | Maintainer-merged PRs with reproducible before/after tests. |
| 1,000 active offline utility users | No field adoption evidence; no tracking installed | A defined, consent-respecting measurement method and observed active use. |
| Top-three organic/AI citation visibility | No measured result | Defined queries, geography, measurement dates, and reproducible observations. |
| Production website | Deferred by owner | Actual host/domain configured, deploy verified, URL and commit recorded. |

## Next reality check

PocketField provides the shortest path to external feedback. Observe five
intended users completing one real note/checklist task, disconnecting, reopening
the app, and restoring a backup. Record failures and ask them to use it again
without prompting. A proposed continuation threshold is at least four of five
completing the core task unaided, zero lost records, and three returning for a
second real session within a week. These are test criteria, not existing results.

If that fails, fix the observed obstacle or narrow the use case before adding
features. Offlabel's next step is independent source extraction review;
Upstream's is a small, reproducible contribution to a chosen maintainer's actual
workflow. Do not send outreach or publish unverified security details merely to
make the activity count rise.
