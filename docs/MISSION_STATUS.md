# Mission status

Updated: **2026-12-18**. **Mission open; site published; external evidence pending.**

This record uses the completion criteria in the
[original brief](../PROJECT_BRIEF.md#15-success-metrics-first-12-months).
External outcomes require their own evidence. No impact milestone is currently
recorded as achieved.

## Completion rule

The brief provides three alternative impact routes. At least **one** must be
demonstrated:

1. A published rare-disease candidate dossier reviewed by a lab or foundation.
2. At least five accepted security patches in critical open-source projects.
3. At least 1,000 active users of an offline utility.

Discoverability is a separate goal: top-three organic or AI-citation visibility
for defined, relevant long-tail queries. A build, an index file, or a query that
only contains this project's name does not establish that result.

## Evidence register

| Outcome | Verified evidence recorded | Current state | Evidence needed to close it |
| --- | --- | --- | --- |
| Lab/foundation candidate review | [Request submission acknowledged](../tracks/01-offlabel/review-packets/wolfram-dantrolene/OUTREACH_LOG.md); no qualifying review artifact | Open | Dated review identifying a qualified reviewer and organization, dossier version, scope, corrections, and conclusion. |
| Five accepted security patches | No qualifying upstream merges | Open | Five distinct maintainer-merged fixes with supported security impact, affected revision, regression test, and merge URL. |
| 1,000 active offline users | No validated active-user count | Not measured | Defined active period, qualifying real use, privacy-preserving deduplication, exclusions, and inspectable aggregate evidence. |
| Top-three discoverability | [Six predeclared query checks](discovery/README.md) surfaced no project URL in the first three distinct results. | Organic rank and AI citations unmeasured | Retain dated, localized organic positions or independent answer citations for the fixed panel. |
| Production deployment | [GitHub Pages deployment and live checks](HOSTED_RELEASE.md) | Published | Repeat hosted acceptance after changes; perform device-specific offline and backup preflight before field sessions. |

No qualifying evidence recorded is not a claim that nobody has used the code or
read the repository. It states what this project can currently substantiate.

## Current contribution batch

| Prepared output | Concrete result | Next outside evidence |
| --- | --- | --- |
| [Wolfram/dantrolene review packet](../tracks/01-offlabel/review-packets/wolfram-dantrolene/REVIEW_PACKET.md) | FDA product provenance, two unique studies, aggregate registry comparison, explicit null findings, and a falsifiable exposure/function question. A [Figure 2B analysis](../tracks/01-offlabel/review-packets/wolfram-dantrolene/FIGURE_2B.md) and [public review form](https://github.com/streamentry/ProjectLongtail/issues/new?template=wolfram-review.yml) narrow the question. Endpoint mapping remains unresolved. | A qualified lab or foundation's dated critique. The Snow Foundation's contact form acknowledged the authorized request on 2026-12-12; substantive review remains pending. |
| [Vite robustness patch](../tracks/03-upstream/contributions/vite-network-interfaces/README.md) | Minimal change against a pinned real upstream revision; regression tests and a compiled local HTTP reproduction pass after the fix. | A contributor's personal review and authored submission, then maintainer feedback. This is not a security-patch milestone. |
| [PocketField pilot pack](../tracks/02-pocketfield/pilot/README.md) | Bilingual tasks, blank consent-safe records, fixed continuation rules, a tested local evaluator, and a live HTTPS app. | Five genuine field sessions after preflight on their actual devices, then voluntary return observations. Hosting is available; participants have not been observed. |

These artifacts are ready for inspection. The form acknowledgment records
submission only; none of the substantive outside evidence in this table has
been obtained or simulated as a project outcome.

## What counts

### Research

A useful review may reject the candidate or identify a decisive uncertainty.
Record that outcome faithfully. Reviewer acceptance of an extraction is not
clinical efficacy, endorsement of treatment, or permission to administer a drug.
AI reviews, the original paper's peer review, and a self-assigned rubric score
do not establish external review of the Longtail dossier. Disclose a reviewer's
relationship to the original studies; never imply independence that does not exist.

### Upstream

Local reproductions, opened PRs, and prepared patches remain separate stages.
A robustness fix is worth contributing but does not become a security fix by
being placed in the Upstream track. Do not count duplicate PRs, dependency bumps
that break supported runtimes, or this repository's own merges as outside impact.
Follow each project's contribution and security-disclosure process.

### PocketField

A five-person pilot tests whether the core workflow deserves a wider rollout.
It cannot establish the 1,000-user milestone. Exclude developers, synthetic
observations, bots, installs without use, and duplicate people/devices from any
active-user claim. Define measurement and consent before collecting a wider cohort.

### Discoverability

The [six-query panel](discovery/queries.json) was registered after launch
and before the first panel run. On December 18 the [retrieval baseline](discovery/2026-12-18.json)
included no project URL among the first three distinct results for any of
the six questions. Search location was unavailable. This is one observation
of retrieval, with no evidence about organic rank, AI citation or index coverage.

Repeat the same queries and retain misses. Report organic positions and AI
citations separately, with dates, engine or model, market and page versions.
Do not infer stable visibility from one observation.

## Operating decision

Prioritize a small output that a real expert or intended user can inspect.
Prepare complete review material, check sources and reproductions, and then
seek the outside response. Stop adding speculative features when the unresolved
question requires a reviewer, maintainer, field participant, or live deployment.

If a candidate's evidence is contradicted, preserve the negative result and
change the research decision. If an upstream fix is already covered, contribute
to that work rather than duplicate it. If the field pilot loses a record or
exposes another person's data, stop expansion and reproduce and fix the failure.

The owner authorized continued repository work and verified merges, and enabled
GitHub Pages publishing through [PR #10](https://github.com/streamentry/ProjectLongtail/pull/10).
The [hosted release record](HOSTED_RELEASE.md) supersedes the earlier deployment
deferral for this GitHub Pages site; no Cloudflare launch or custom-domain change
is recorded. External submissions and outreach must stay within
explicit authorization and identify the actual artifact being submitted;
preparing a draft never counts as sending it.

## Engineering evidence already established

The first release and its browser-test correction are merged in
[PR #1](https://github.com/streamentry/ProjectLongtail/pull/1) and
[PR #2](https://github.com/streamentry/ProjectLongtail/pull/2).
The merged `d0e3068` commit passed
[web quality](https://github.com/streamentry/ProjectLongtail/actions/runs/48960269209)
and [Python 3.11-3.14 checks](https://github.com/streamentry/ProjectLongtail/actions/runs/48960269229).
The [v0.1.0 release record](RELEASE_STATUS.md) preserves those engineering results.
