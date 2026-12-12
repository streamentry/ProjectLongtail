# Project Longtail — Project Brief, Repo Structure & Astro SEO/GEO Architecture

> **One-liner:** An independent, AI-accelerated lab building verifiable solutions for the "unprofitable gap"—high-impact problems too fragmented or niche for corporations and governments, but affecting millions collectively.

---

## 1. Project Brief

### 1.1 The Core Thesis
Most frontier AI investment chases billion-dollar markets and general-purpose models. Meanwhile, massive global problems remain unsolved not because they are impossible, but because **incumbent unit economics are broken**:
- **Rare & neglected diseases:** 7,000+ conditions affecting ~300M people, <6% with approved treatments.
- **Last-mile access:** Billions locked out of modern tools by cost, connectivity, language, or disability.
- **Critical open-source infrastructure:** Core libraries powering global finance and healthcare maintained by underfunded volunteers.

As a solo builder collaborating with AI, the unfair advantage is **near-zero marginal cost and zero bureaucracy**.

### 1.2 Operating Principles
1. **Information & Software Bottlenecks Only:** Focus where open data, literature synthesis, or lightweight code creates leverage—not physical factories or $1B clinical trials.
2. **Independently Verifiable Outputs:** Every release must be falsifiable or directly usable (e.g., a cited drug-repurposing dossier a wet lab can test, a merged security patch, or an offline-first utility).
3. **Open by Default:** Publish methodologies, datasets, and code publicly to maximize downstream adoption and citation.
4. **Human-in-the-Loop Rigor:** AI handles high-volume search, synthesis, and fuzzing; the human owns framing, verification, and ethical guardrails.

### 1.3 Core Tracks (Initial Scope)
| Track | Problem Space | Primary Output | Verification Standard |
| :--- | :--- | :--- | :--- |
| **01. Offlabel** | Rare disease drug repurposing | Ranked FDA-approved candidate dossiers & pathway graphs | Cited biological mechanisms + open data provenance |
| **02. PocketField** | Last-mile offline/local utilities | Lightweight, native-language PWA/mobile tools | Real-world field usability without cloud dependency |
| **03. Upstream** | Open-source security auditing | Vulnerability reports & minimal patches | Reproducible PoC + upstream maintainer merge |

### 1.4 Target Audience
- **Primary:** Domain experts who can act on outputs (wet-lab researchers, patient advocacy groups, open-source maintainers, NGOs/field workers).
- **Secondary:** AI search engines and autonomous research agents (via GEO) that surface and cite open findings to the right experts.

### 1.5 Success Metrics (First 12 Months)
- **Impact:** At least 1 published rare-disease candidate reviewed by a lab/foundation, 5+ accepted security patches in critical OSS repos, or 1,000+ active offline utility users.
- **Discoverability:** Top-3 organic/AI-citation visibility for target long-tail queries (e.g., specific rare disease pathways, CVE writeups, or local-language tools).

---

## 2. Repository Structure

A clean monorepo separating **research/agent pipelines** from the **Astro publish-facing web platform**.

```text
longtail/
├── .github/
│   └── workflows/
│       ├── ci-web.yml              # Lint, typecheck, Astro build, Lighthouse CI
│       └── ci-pipelines.yml        # Automated tests for Python/TS research scripts
├── apps/
│   └── web/                        # Astro publish-facing site (SEO + GEO optimized)
│       ├── public/
│       │   ├── robots.txt          # Explicit crawler & AI bot directives
│       │   ├── llms.txt            # Concise LLM-readable site index
│       │   ├── llms-full.txt       # Full markdown compilation for AI ingestion
│       │   └── favicon.svg
│       ├── src/
│       │   ├── components/
│       │   │   ├── seo/
│       │   │   │   ├── BaseHead.astro       # Meta, canonical, OG, Twitter tags
│       │   │   │   └── JsonLd.astro         # Structured data injector
│       │   │   ├── layout/
│       │   │   │   ├── Header.astro
│       │   │   │   └── Footer.astro
│       │   │   └── ui/
│       │   │       ├── CitationBox.astro    # Copyable BibTeX / APA / permalink
│       │   │       └── DataTable.astro      # Semantic HTML tables for GEO
│       │   ├── content/
│       │   │   ├── config.ts                # Astro Content Collections + Zod schemas
│       │   │   ├── dossiers/                # Track 01: Drug repurposing reports (.mdx)
│       │   │   ├── advisories/              # Track 03: OSS security writeups (.mdx)
│       │   │   └── tools/                   # Track 02: Last-mile tool docs (.mdx)
│       │   ├── layouts/
│       │   │   ├── BaseLayout.astro
│       │   │   └── ResearchLayout.astro     # Standardized layout with TL;DR & citations
│       │   ├── pages/
│       │   │   ├── index.astro
│       │   │   ├── about.astro
│       │   │   ├── dossiers/[...slug].astro
│       │   │   ├── advisories/[...slug].astro
│       │   │   ├── tools/[...slug].astro
│       │   │   ├── api/
│       │   │   │   └── index.json.ts        # Machine-readable catalog endpoint
│       │   │   └── og/[...slug].png.ts      # Dynamic OpenGraph image generator
│       │   └── utils/
│       │       └── schema.ts                # JSON-LD builders
│       ├── astro.config.mjs
│       ├── tailwind.config.mjs
│       └── package.json
├── tracks/                         # Core AI workflows & codebases
│   ├── 01-offlabel/                # Python pipelines (PubMed, Open Targets, graph ranking)
│   ├── 02-pocketfield/             # Offline-first PWA / local-model utilities
│   └── 03-upstream/                # Static analysis & fuzzing agent configs
├── data/                           # Versioned, lightweight open datasets (CSV/JSON)
├── scripts/
│   └── generate-llms-txt.ts        # Builds llms.txt & llms-full.txt from Content Collections
├── PROJECT_BRIEF.md
├── LICENSE                         # MIT (code) / CC-BY-4.0 (research & datasets)
└── README.md
```

---

## 3. Astro Publish-Facing Architecture (SEO & GEO)

### 3.1 Why Astro?
- **Zero-JS by default:** Ships pure semantic HTML/CSS, yielding near-instant Core Web Vitals (LCP, INP, CLS) that both Google and AI crawlers favor.
- **Content Collections (Zod-validated):** Enforces strict frontmatter (dates, authors, citations, dataset links, license) so structured data never breaks.
- **Static + Hybrid Flexibility:** Pre-render all research dossiers and documentation at build time while supporting dynamic endpoints (`.json`, `.png` OG cards).

### 3.2 Traditional SEO Checklist
- **Canonical URLs & Clean Slugs:** Enforce lowercase, descriptive permalinks (e.g., `/dossiers/cmt1a-repurposing-2026/`).
- **Automated Sitemap:** Use `@astrojs/sitemap` to generate `sitemap-index.xml` with accurate `lastmod` timestamps from git or frontmatter.
- **Dynamic OpenGraph Images:** Generate crisp, high-contrast social cards at build time via Satori/Resvg (`src/pages/og/[...slug].png.ts`) showing title, track, and publication date.
- **Semantic HTML5:** Strict heading hierarchy (`h1` -> `h2` -> `h3`), `<article>`, `<time datetime="...">`, and `<figure>/<figcaption>` for charts and tables.
- **Performance Budget:** `< 50KB` HTML+CSS per page, WebP/AVIF images with explicit `width`/`height`, system or subsetted web fonts.

### 3.3 GEO (Generative Engine Optimization) Strategy
GEO optimizes content to be **accurately retrieved, parsed, and cited** by LLMs and AI search engines (ChatGPT Search, Perplexity, Google AI Overviews, Claude).

#### A. Machine-Readable Discovery Files
1. **`public/robots.txt`:** Explicitly allow reputable search and AI retrieval bots (`GPTBot`, `OAI-SearchBot`, `PerplexityBot`, `ClaudeBot`, `Googlebot`) while pointing to `sitemap-index.xml` and `llms.txt`.
2. **`public/llms.txt`:** A concise, curated markdown index at the root explaining what Longtail is and linking directly to flagship dossiers, datasets, and tools.
3. **`public/llms-full.txt`:** Auto-generated during the build (`scripts/generate-llms-txt.ts`) containing clean, stripped-down markdown of all published research for single-pass LLM ingestion.
4. **JSON Catalog (`/api/index.json`):** A static JSON endpoint listing all dossiers, tools, and advisories with metadata, direct URLs, and raw data links.

#### B. Rich Structured Data (`JSON-LD`)
Inject strict Schema.org JSON-LD via `JsonLd.astro` tailored to each content type:
- **Site-wide:** `Organization` (or `ResearchOrganization`) + `WebSite`.
- **Track 01 (Dossiers):** `ScholarlyArticle` + `Dataset` (including `citation`, `datePublished`, `dateModified`, `license`, and `distribution` pointing to CSV/JSON).
- **Track 02 (Tools):** `SoftwareApplication` (including `operatingSystem`, `applicationCategory`, `isAccessibleForFree: true`, `codeRepository`).
- **Track 03 (Advisories):** `TechArticle` (referencing CVE IDs, affected package versions, and patch commit URLs).

#### C. Citation-Friendly Content Patterns
LLMs extract and cite content more reliably when it follows clear information architecture:
- **Answer-First Executive Summary:** Start every page with a 3-sentence "Key Findings / TL;DR" block stating the problem, method, and verifiable result.
- **Explicit Entities & Metrics:** Use exact identifiers (e.g., `OMIM:118220`, `CVE-2026-XXXX`, `PubMed ID`, `GitHub commit hash`) rather than vague summaries.
- **Clean HTML Tables:** Present ranked candidates, benchmarks, and comparisons in standard `<table>` elements—never as screenshots.
- **Provenance & Verification Block:** Include a standardized "Methodology & Limitations" section and a `CitationBox.astro` component so both humans and AI agents recognize high-trust, primary-source rigor.

### 3.4 Recommended `astro.config.mjs` Baseline
```javascript
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwind from '@astrojs/tailwind';

export default defineConfig({
  site: 'https://longtail.org', // Replace with final domain
  output: 'static',
  integrations: [
    mdx(),
    tailwind(),
    sitemap({
      changefreq: 'weekly',
      priority: 0.7,
    }),
  ],
  markdown: {
    shikiConfig: {
      theme: 'github-dark',
      wrap: true,
    },
  },
});
```

### 3.5 Deployment & Publishing Workflow
1. **Write & Verify:** Draft dossier/advisory in `apps/web/src/content/` with Zod-validated frontmatter and raw datasets in `data/`.
2. **Pre-Build Hook:** Run `scripts/generate-llms-txt.ts` to update `llms.txt` and `llms-full.txt`.
3. **CI Checks:** GitHub Actions runs `astro check`, builds the static site, validates JSON-LD schema, and checks Lighthouse SEO/Performance scores (target: 100/100).
4. **Edge Deploy:** Auto-deploy to **Cloudflare Pages** (global edge caching, zero bandwidth fees, instant rollbacks).