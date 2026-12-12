# Project Longtail Design System (`DESIGN.md`)

> **Aesthetic Direction:** *Field Lab & Power-Law Workbench* — utilitarian editorial clarity anchored by three color-coded problem tracks and a signal-orange long-tail accent. Built for scannable research dossiers, offline field utilities, and security advisories.

---

## 1. Visual Identity & Track Palette

Project Longtail spans two surfaces sharing one cohesive physical-notebook palette: the static Astro publishing workbench (`apps/web/`) and the offline PocketField utility (`tracks/02-pocketfield/app/`).

### Core Tokens (`apps/web/src/styles/global.css`)
| Token | Value | Role |
| :--- | :--- | :--- |
| `--paper` | `#faf8f2` | Primary canvas (warm field-notebook paper) |
| `--ink` | `#193c32` | Deep pine headings, primary buttons, and active strokes |
| `--text` | `#2a3933` | High-contrast body copy |
| `--muted` | `#617067` | Metadata, dates, and secondary captions |
| `--orange` | `#ce622f` | Signal accent: power-law tail bars, live dot, active nav underline, focus ring |
| `--line` | `#d8ddd2` | Hairline dividers and card frames |

### Track Color Coding
Every artifact belongs to one of three tracks and carries a distinct surface tint + icon:
| Track | Token | Hex | Icon | Domain |
| :--- | :--- | :--- | :--- | :--- |
| `01 / Offlabel` | `--sage` | `#e7eddf` | `flask` | Rare-disease repurposing dossiers |
| `02 / PocketField` | `--sand` | `#f1e8d5` | `smartphone` | Offline last-mile field utilities |
| `03 / Upstream` | `--blue` | `#e4ebec` | `shield` | Coordinated OSS security advisories |

---

## 2. Typography

- **Display (`h1`, `h2`, card titles):** `Georgia, "Times New Roman", serif`, regular weight (`400`), tight tracking (`-0.025em` to `-0.055em`).
- **UI & Body:** `Arial, Helvetica, sans-serif`, `1.65` line height for instant rendering with zero webfont download.
- **Technical Metadata & Checksums:** `ui-monospace, SFMono-Regular, Consolas, monospace`.

---

## 3. Icon-First Scannability & Copy Budget

### Icon System (`apps/web/src/components/ui/Icon.astro` & `tracks/02-pocketfield/app/`)
- Uniform 15–16px inline SVGs (`stroke="currentColor"`, `stroke-width="1.6"`, `aria-hidden="true"`).
- Track cards and entry cards lead with a track icon + status chip so visitors immediately distinguish dossiers, tools, and advisories without reading paragraphs.
- PocketField (`tracks/02-pocketfield/app/`) uses concise icon-led bilingual (EN/VI) controls designed for single-thumb use on low-end Android devices offline.

### Copy Budget
- **Nav items:** 1–2 words + icon (`Work`, `Method`, `About`, `GitHub`).
- **Hero:** Short headline + 1-sentence support line + 3 icon-prefixed proof chips (`Open source`, `Evidence attached`, `Offline-ready`).
- **Cards:** Eyebrow with track icon, status badge, concise title, 1–2 line summary, date + arrow.
- **Approach steps:** Number + icon + 3–5 word title + 1 concise sentence.

---

## 4. Accessibility & Verification

- WCAG 2.1 AA validated via `@axe-core/playwright` across all pages; `3px solid var(--orange)` focus outlines (`5px` offset); zero horizontal overflow at 360px–1500px; readable with JavaScript disabled.
- Verify after any UI change:
  - `npm run test:unit` (Node unit tests + Python track tests)
  - `npm run verify` (Astro check + build + validate + Playwright/Axe + PocketField smoke)
