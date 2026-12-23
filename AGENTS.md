# Project Longtail Agent Guide (`AGENTS.md`)

Read `README.md`, `PROJECT_BRIEF.md`, `SECURITY.md`, and `DESIGN.md` before changing tracks or web code.

## Mission
Build independently verifiable, open public-good solutions for neglected bottlenecks across three tracks:
- **`tracks/01-offlabel` (Dossiers):** Rare-disease drug-repurposing evidence audits.
- **`tracks/02-pocketfield` (Tools):** Offline-first, zero-cloud last-mile utilities.
- **`tracks/03-upstream` (Advisories):** Critical open-source security auditing & minimal upstream fixes.

## Track-Specific Non-Negotiable Standards
1. **Track 01 (`01-offlabel`):** Cite explicit PubMed/OMIM/Open Targets IDs and full provenance. Preserve null, negative, and contradictory evidence. **Zero** individualized medical advice, clinical recommendations, or implied wet-lab validation.
2. **Track 02 (`02-pocketfield`):** Offline-first, zero cloud dependency, zero telemetry, bilingual EN/VI parity, WCAG 2.1 AA accessibility, and explicit data-export/backup limits (browser storage is not encrypted medical storage).
3. **Track 03 (`03-upstream`):** Strict **Coordinated Vulnerability Disclosure (CVD)**. Never commit unpatched exploit PoCs, target vulnerability details, or advisory drafts for third-party projects into public Git history before upstream maintainers patch and authorize disclosure. Never describe a static-scanner hit as a confirmed vulnerability without reproducible verification.
4. **Anti-Sprawl Discipline:** Advance one verified artifact per PR. Never fabricate citations, field-pilot outcomes, upstream merges, or benchmark metrics.

## Verification
- Python track tests: `python3 -m unittest discover -s tests/python -v`
- PocketField model tests: `node --test tracks/02-pocketfield/tests/*.test.mjs`
- Full web + accessibility + build suite (Node `>=22.23.4`): `npm run verify` (`check`, `test:unit`, `build`, `validate`, `test:web`).

## Search and AI visibility

Follow [the SEO and GEO rules](docs/SEO-GEO.md) when changing public pages. Visibility never justifies a stronger claim, an early publication or a weaker check.
