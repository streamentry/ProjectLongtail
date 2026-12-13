# Hosted release: GitHub Pages

Observed **2026-12-13**. **Published; release checks recorded; mission still open.**

## Public entry points

- [Research site](https://streamentry.github.io/ProjectLongtail/).
- [PocketField app](https://streamentry.github.io/ProjectLongtail/field/).
- [Wolfram/dantrolene dossier](https://streamentry.github.io/ProjectLongtail/dossiers/wolfram-dantrolene-replication-audit/).

## Publication evidence

The repository owner authored [PR #10](https://github.com/streamentry/ProjectLongtail/pull/10)
to publish GitHub Pages automatically from main. Its merge commit was
[`5829c3a82b89e62b59e0ed3b0f808f0fbaf3c083`](https://github.com/streamentry/ProjectLongtail/commit/5829c3a82b89e62b59e0ed3b0f808f0fbaf3c083).
The [Pages workflow](https://github.com/streamentry/ProjectLongtail/actions/runs/48979444589)
completed its deployment job successfully. That commit also passed
[Web quality](https://github.com/streamentry/ProjectLongtail/actions/runs/48979444553)
and [Research pipelines](https://github.com/streamentry/ProjectLongtail/actions/runs/48979444570).

This records an existing publication. Earlier release and outreach records that
say deployment was deferred describe the state before PR #10. The current host
is GitHub Pages; no Cloudflare deployment or custom-domain change is recorded.

## Live acceptance observations

The [HTTP verification record](verification/hosted-release-2026-12-13.json)
retains checked URLs, response codes, sizes, and hashes. It distinguishes hosted
responses from the CI evidence above. The deployed revision comes from the Pages
workflow, while source-file comparisons check the bytes actually served.

| Check | Observed result |
| --- | --- |
| Homepage and work catalog | Loaded on the public host. The catalog listed five publications; filtering for Wolfram returned the expected dossier. |
| Published dossier | Loaded through the catalog with its research-draft status, pending review, limitations, source links, and datasets intact. |
| PocketField readiness | The HTTPS app displayed `Offline ready` in English and `Sẵn sàng ngoại tuyến` in Vietnamese. |
| PocketField local workflow | A clearly labeled developer-test note was created, edited, found by search, and retained after reload. Vietnamese selection also survived reload. |
| Test cleanup | The temporary note was deleted through the app's confirmation dialog, and the fieldbook returned to zero entries. No real participant data was entered. |
| HTTP and content checks | 28 URLs checked; five catalog entries; seven dataset hashes and five PocketField source files matched the repository; the social image was 1200 × 630; the missing path returned HTTP 404. Canonicals, JSON-LD presence, discovery links, and sitemap entries passed the checks described in the machine-readable record. |

The UI observations used a cloud Chromium browser on the live host. They are
developer release checks, not participant observations or active-user evidence.
The browser remained online: the readiness indicator does not replace a real
network-off reopen. No physical phone, live backup/restore session, or field
session is claimed by this record. The automated build/browser suites cover
additional offline and recovery cases against their test server.

## Publishing gate

The Pages workflow now calls both reusable quality workflows for the same
commit, then publishes the static artifact produced by the successful web run.
A failed browser, accessibility, Lighthouse, or research check prevents that
run from reaching deployment. This avoids the former independent push jobs
that could publish before the complete quality results were known.

Every Lighthouse attempt is retained. One low performance score may receive a
single retry, with both results visible. The record does not assume that the
cause was runner jitter. Non-performance category failures remain release
failures, and the numerical thresholds have not been lowered.

## Next outside evidence

The live app removes the earlier hosting prerequisite for a
[five-person pilot](../tracks/02-pocketfield/pilot/README.md). Preflight offline
reopen and backup/restore on the actual devices before observing participants.
The existing consent, first-attempt, return, and safety criteria still apply.

The foundation review remains pending, no accepted security-patch evidence is
recorded, and the live checks do not establish field adoption or search/AI
visibility. See [mission status](MISSION_STATUS.md). A working publication
creates a route to feedback; it does not supply that feedback.
