# Project Longtail

**Small, verifiable contributions to overlooked problems.**

An independent, open lab combining a static research publishing platform,
reproducible evidence workflows, a bilingual offline field notebook, and local
software-security reproductions. The original project brief is preserved in
[PROJECT_BRIEF.md](PROJECT_BRIEF.md).

**Open:** [Research site](https://streamentry.github.io/ProjectLongtail/) ·
[PocketField](https://streamentry.github.io/ProjectLongtail/field/)

## What is here

| Track | Working deliverable | Evidence boundary |
| --- | --- | --- |
| **01 · Offlabel** | PubMed and Open Targets retrieval, validated evidence intake, deterministic work-queue ranking, JSON/CSV/Markdown/graph exports | Research tooling. Scores are not treatment recommendations; synthetic examples are labeled. |
| **02 · PocketField** | English/Vietnamese offline PWA for field notes and supplies; editing, search, completion, backups, safe imports and CSV exports | Browser-tested prototype. Real field adoption has not yet been demonstrated. |
| **03 · Upstream** | Non-executing Python source triage, a local path-containment reproduction, and a prepared Vite robustness patch | The fixture is educational. The real upstream patch is unsubmitted and carries no accepted security-patch credit. |
| **Publishing** | Astro site with validated collections, citations, datasets, social cards, sitemaps, structured data, crawler policies, and machine-readable indexes | Discoverability infrastructure, not a promise of ranking or AI citation. |

The research entries include a selected-trial CMT1A audit and a
[Wolfram/dantrolene replication audit](apps/web/src/content/dossiers/wolfram-dantrolene-replication-audit.md).
They preserve negative findings and leave AI-assisted extraction pending
independent review. The Wolfram packet compares the paper and trial registry,
flags unresolved differences, and provides a concrete question for an expert.

**The project mission remains open.** See [mission status](docs/MISSION_STATUS.md)
for the original impact criteria and evidence required to close them, and the
[v0.1.0 release record](docs/RELEASE_STATUS.md) for the completed engineering
foundation. The brief allows any one of three impact routes; repository activity
does not automatically satisfy any of them.

## Work ready for external feedback

- [Wolfram/dantrolene review packet](tracks/01-offlabel/review-packets/wolfram-dantrolene/REVIEW_PACKET.md): source annotations, unresolved questions, and a bounded review request.
- [PocketField field pilot](tracks/02-pocketfield/pilot/README.md): English/Vietnamese task scripts, blank observations, privacy boundaries, and continuation criteria.
- [Upstream contribution work](tracks/03-upstream/README.md): reproducible local findings and the status of prepared contributions.

The Wolfram review request was submitted to The Snow Foundation on 2026-12-12;
the [submission record](tracks/01-offlabel/review-packets/wolfram-dantrolene/OUTREACH_LOG.md)
contains the website acknowledgment. Substantive review remains pending. Pilot
templates contain no field observations. GitHub Pages is now published; the
[hosted release record](docs/HOSTED_RELEASE.md) separates live checks from the
external review and field-use evidence still needed.

## Run locally

Requirements: Node **24.24.0** (see `.nvmrc`), npm, and Python **3.11+**. Python
workflows use the standard library; no API key is required for the local demo.

```sh
npm ci
npm run dev
```

Open **http://localhost:4321/ProjectLongtail/**. PocketField is at
**http://localhost:4321/ProjectLongtail/field/**. Wait for its offline-ready
message before disconnecting. A first visit still needs a connection; browser
storage is not a backup.

```sh
# Complete local verification
npx playwright install chromium
npm run verify
npm run test:lighthouse

# Production output in apps/web/dist
npm run build
npm run preview
```

Builds and tests use the checked-in content and fixtures. They do not require a
model provider or live scientific APIs. `reports/`, test outputs, and local
environment files are ignored by Git.

## Reproduce the research workflows

```sh
# Explicitly synthetic evidence example
python3 tracks/01-offlabel/offlabel.py rank data/offlabel/evidence.example.json --output reports/offlabel

# Real selected historical trial annotations, pending independent review
python3 tracks/01-offlabel/offlabel.py rank data/cmt1a/evidence.json --output reports/cmt1a

# Candidate replication audit; pending evidence remains unscored
python3 tracks/01-offlabel/offlabel.py rank data/wolfram-dantrolene/evidence.json --output reports/wolfram-dantrolene

# Local vulnerable-versus-fixed path guard
python3 tracks/03-upstream/reproduce.py

# Parse a local checkout without executing its Python source
python3 tracks/03-upstream/audit.py scan tracks/03-upstream/fixtures --output reports/upstream.json

python3 -m unittest discover -s tests/python -v
```

Live retrieval and limits are documented in [Offlabel](tracks/01-offlabel/README.md).
See [PocketField](tracks/02-pocketfield/README.md) for data and offline behavior,
and [Upstream](tracks/03-upstream/README.md) for scanner scope and disclosure rules.

## Publish

The repository owner enabled GitHub Pages in
[PR #10](https://github.com/streamentry/ProjectLongtail/pull/10). The current site
is <https://streamentry.github.io/ProjectLongtail/>. The Pages workflow calls the
web and research quality workflows for the same commit, then publishes their
verified static artifact after both pass. PR checks do not deploy.

The site is static. Set its public origin and path **at build time**:

```sh
SITE_URL=https://your-domain.example BASE_PATH=/ npm run build
SITE_URL=https://your-domain.example BASE_PATH=/ npm run validate
```

The default origin/path matches the active GitHub Pages release. For another
host, set its actual domain before building. A local build does not publish it.

Cloudflare Workers static assets are configured in `wrangler.toml`. Existing
Cloudflare Pages projects can use the same `apps/web/dist` artifact. See the
[deployment runbook](docs/DEPLOYMENT.md) for commands, verification, and rollback.
Cloudflare and a custom domain remain future options; no credentials are included.

## Research publishing contract

Content lives in `apps/web/src/content/{dossiers,tools,advisories}/`. Validated
metadata includes dates, authors, exactly three summary statements, citations,
limitations, evidence status, license, and dataset links. Externally reviewed
status requires a review artifact; reproduced status requires a command and
expected behavior. `draft: true` excludes an entry from public routes and indexes.

The same collections generate:

- Article HTML, semantic tables, citation text and BibTeX.
- `api/index.json`, with explicit status and limitations.
- `llms.txt` and `llms-full.txt`, generated at build time.
- OpenGraph PNGs at `og/<collection>/<slug>.png`.
- Canonical URLs, JSON-LD, and sitemaps with article modification dates.

`llms.txt` is an additional discovery format. Its presence does not establish
that a particular search engine consumes it or will cite the content. Research
pages remain readable without client-side JavaScript.

## Repository map

```text
apps/web/                 Astro publishing application
tracks/01-offlabel/        Evidence intake, retrieval, and export CLI
tracks/02-pocketfield/     Standalone offline notebook and checklist PWA
tracks/03-upstream/        Static triage and local security reproductions
data/                     Publishable fixtures and original source annotations
scripts/                  Asset preparation and release validation
tests/                    Content, browser, and Python regression tests
docs/                     Architecture, deployment, release status
.github/workflows/        Web and pipeline quality gates
```

## Contribution and license

See [CONTRIBUTING.md](CONTRIBUTING.md), [SECURITY.md](SECURITY.md),
[AGENTS.md](AGENTS.md), [DESIGN.md](DESIGN.md),
[the architecture decisions](docs/ARCHITECTURE.md), and the
[bottleneck proposal form](https://github.com/streamentry/ProjectLongtail/issues/new?template=bottleneck-proposal.yml)
(never post unpatched vulnerabilities in public issues). Original code is
[MIT](LICENSE); original research and data annotations are
[CC BY 4.0](LICENSE-CONTENT.md). Third-party data and font assets retain their licenses.
