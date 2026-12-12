# Architecture decisions

## Publishing and evidence collection are separate

The Astro build consumes versioned files and never calls a scientific API or
model. Offlabel's network commands are explicit intake steps that record
provenance before interpretation. API availability cannot silently alter a release.

## One validated content model

Astro 7 uses `src/content.config.ts` with glob loaders. Shared schemas live in
`src/utils/content-schema.ts`, replacing the older collection location in the
initial brief. Invalid metadata must fail before publishing.

HTML, structured data, catalog JSON, and LLM-readable files use the same
published entries. `draft: true` removes an entry from those outputs. JSON-LD
serialization escapes script delimiters. Article modification dates come from
frontmatter, not the time of each build.

## Discovery files are prerendered endpoints

`llms.txt`, `llms-full.txt`, `robots.txt`, and `api/index.json` are generated
during Astro's static build. There is no separate parser with a different schema.
MDX module, expression, and component syntax is removed from the full-text
compilation; ordinary prose, headings, tables, and code examples stay readable.

Semantic HTML and accurate sources do the core publishing work. Additional
formats are conveniences, not guarantees of search visibility or AI citation.

## Plain CSS and build-time social cards

A small stylesheet and system fonts serve the site's design without the
brief's optional Tailwind integration. Resvg renders build-time 1200×630 PNG
cards with a bundled licensed font that is not shipped to visitors. No external
social-card service or runtime rendering API is required.

## Separately scoped offline software

PocketField is a dependency-free static app that can run independently. Its
assets are copied under `field/`, and its service worker controls only that
directory. Relative URLs support root and subpath hosting. Records remain in
browser storage; there is no account, analytics, cloud sync, or model API.

Imports are validated before changing records. Quota errors, corrupt storage,
and another tab's edits have explicit states. JSON is the restoration format;
CSV exports neutralize spreadsheet formulas. Browser storage is not a backup.

## Research and security claims remain bounded

Offlabel scores a work queue, not efficacy. Pending evidence cannot contribute
to a reviewed-evidence score. Approval assertions need explicit provenance;
neither a gene association nor a paper title establishes approval. The first
real audit uses pending annotations of negative randomized trials.

Upstream parses syntax without executing a checkout. Flags require triage; its
vulnerable examples are local fixtures. Neither a CVE nor an upstream merge is
claimed for these demonstrations.

## Verification covers integration boundaries

Unit tests use fixtures. Browser tests exercise rendered content and actual
PWA storage/offline behavior. The release validator checks internal links,
metadata, JSON-LD, dates, crawler indexes, PNG dimensions, and a 50-KiB
uncompressed HTML-plus-CSS budget for research pages. A root-path custom-origin
build detects hardcoded subpaths. Live API smoke tests are recorded separately
from deterministic regression checks.
