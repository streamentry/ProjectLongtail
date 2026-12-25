# Longtail publishing platform

This Astro 7 site renders all publications as static HTML. It uses native CSS, system fonts, and JavaScript only for library filtering and copying citations. No account, analytics SDK, or external font request is required.

Run commands from the repository root:

```sh
npm ci
npm run dev
npm run check
npm run build
npm run validate
npm run test:web
```

The production output is `apps/web/dist`. `npm run build` first copies the PocketField PWA and versioned datasets into the site's public assets.

## Deployment URLs

`SITE_URL` must be the origin, such as `https://example.org`, without a path. `BASE_PATH` is the mount point, such as `/ProjectLongtail` or `/`. The default matches the active GitHub Pages site, `https://streamentry.github.io/ProjectLongtail/`. A local build does not publish; the repository's Pages workflow handles verified main-branch releases. See the [hosted release record](../../docs/HOSTED_RELEASE.md).

All internal links, canonical URLs, social cards, JSON catalog records, dataset links, and generated discovery files derive from these two values. Rebuild when the canonical deployment URL changes. A `robots.txt` file under a subpath is not authoritative for the origin: the origin owner's root-level policy still controls crawlers.

## Add a publication

Use a descriptive lowercase filename in one of:

- `src/content/dossiers/` for Offlabel.
- `src/content/tools/` for PocketField documentation.
- `src/content/advisories/` for Upstream.

Markdown and MDX are supported. Use `.md` unless a component is necessary. Review the existing records for the complete frontmatter shape. Schemas live in `src/utils/content-schema.ts`; `src/content.config.ts` connects them to Astro's glob loaders.

Every record needs dates, authors, three summary sentences, an evidence status, primary source links with access dates, tags, and limitations. Dataset links can be an HTTP(S) URL or a root-relative `/data/...` path. The original text's license is `CC-BY-4.0`.

`updated` cannot precede `published`. Citation identifiers must be unique within a record. `reproduced` requires `reproduction.command` and `reproduction.expected`. `externally-reviewed` requires `review.reviewer`, `review.reviewedAt`, `review.artifactUrl`, and `review.scope`; the review must not be later than the record's update date. A review record documents a particular review, not universal validation.

An advisory must say whose code it describes: `subject: owned-fixture` or `subject: third-party`. There is no default. A third-party advisory also needs `patchUrl` and `disclosure.coordinatedOn` with `disclosure.recordUrl`, dated on or before `published`, and `draft: true` does not exempt it, because a committed draft is already public. The build checks that these are present and dated; it cannot check that the maintainers agreed, so a person must read the linked record. See `SECURITY.md`.

Set `draft: true` to exclude an entry from its route, indexes, sitemap, OG cards, and machine-readable outputs. Drafts still must satisfy the schema so invalid metadata does not sit undetected.

Avoid inventing identifiers, results, review records, affected upstream versions, or adoption figures. Keep clinical hypotheses distinct from care recommendations and synthetic security fixtures distinct from real vulnerabilities. Update the modification date when the substance of a record changes.

## Generated outputs

- `/api/index.json` is the versioned catalog (`schemaVersion: "1.0"`, `entries` array).
- `/llms.txt` is a concise index.
- `/llms-full.txt` includes publication text, summary, status, sources, datasets, and limitations. Its MDX parser removes imports, exports, script/style content, expressions, and component attributes instead of exposing executable source as prose.
- `/sitemap-index.xml` indexes the public HTML pages. Publication `lastmod` values come from frontmatter; static pages without a known modification record omit `lastmod`.
- `/og/default.png` and `/og/<collection>/<slug>.png` are 1200 × 630 PNGs rendered during the build. The bundled DejaVu font makes builds independent of the host's installed fonts; it is not downloaded by site visitors. Its upstream license is in `assets/FONT-LICENSE.txt`.

These files help retrieval and attribution. They do not guarantee search ranking, crawler access, or AI citations.
