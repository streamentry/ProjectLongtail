# PocketField

A small offline fieldbook for observations and supply checklists. English and
Vietnamese are included. The app runs without an account, backend, telemetry,
external fonts, CDN, or AI API.

**Release status:** working software with automated model tests. Field usability,
retention, adoption, and device coverage must be evaluated with actual users;
those outcomes are not established by shipping this app.

## Run it

From the repository root:

```sh
python3 -m http.server 8080 --directory tracks/02-pocketfield/app
```

Open <http://localhost:8080/>. The integrated website serves the same app at
`/field/` (or below the configured site base path). To integrate, copy the contents
of `tracks/02-pocketfield/app/` into `apps/web/public/field/` before building Astro.
There is no build step or package installation for this tool.

Opening `index.html` through `file://` is not supported: JavaScript modules and
service workers need an HTTP origin. Use HTTPS in deployment. Localhost is
supported for development.

## Use it

1. Open the app while connected. Wait for **Offline ready**. Its service
   worker caches the complete app shell, including both languages.
2. Choose **Note** or **Supply**, enter a title, and select **Save**. Expand
   **Add details** when needed. Supplies also have a quantity, unit, and collected
   checkbox. Familiar icons accompany the short action labels.
3. Search text or filter notes, supplies, and outstanding supplies. Edit entries
   in place. Deletion requires confirmation and provides undo for 20 seconds.
4. Select **Tiếng Việt** for the Vietnamese interface. The preference is saved
   with the fieldbook.
5. Open **Backups** and select **Back up JSON** regularly. Use **Import JSON**
   to merge it into a new browser or device. **Export CSV** is for spreadsheets.
   The Help button explains offline use, backups, and privacy. Storage failures
   remain visible in the main screen and automatically reveal backup actions.

Browsers that support installation offer **Install app** or **Add to Home
Screen**. Installation is optional; offline access works in a normal browser
tab after the shell has been cached. Install UI and offline storage lifetime
vary by browser and device.

## Data and privacy

- Entries are saved under `longtail.pocketfield.v1` in this origin's
  `localStorage`. They are not sent to a server. Loading the app itself still
  requests its static assets from the hosting server.
- Browser storage persists across ordinary reloads but can be removed by the
  user, browser eviction, private-browsing cleanup, or device loss. JSON exports
  are the portable backup mechanism. There is no cloud synchronization.
- The practical limit is 1,000 entries **and** a 2 MB JSON backup. Field limits
  are 120 characters for titles, 3,000 for details, and 30 for units; quantities
  are whole numbers from 0 through 999,999.
- This app does not encrypt browser storage or downloaded files. Anyone with
  access to this browser profile can inspect them. Avoid sensitive personal
  data on shared devices.
- If storage writes fail, the app explicitly says **Memory only — export a
  backup**. Entries remain available in that tab until it closes.
- Invalid saved data is preserved; recovery download and an explicit reset are
  offered. It is not silently replaced with an empty collection.
- Another tab's changes block stale writes and prompt a reload. This prevents
  ordinary stale-tab overwrites, but this lightweight localStorage model is
  not a transactional multi-user database. Use one editing tab at a time.

## Backup format and merging

```json
{
  "format": "pocketfield-backup",
  "version": 1,
  "exportedAt": "2026-12-12T08:00:00.000Z",
  "entries": [],
  "settings": { "language": "en" }
}
```

Each entry has `id`, `kind` (`note` or `supply`), `title`, `body`, `quantity`,
`unit`, `done`, `createdAt`, and `updatedAt`. Dates use UTC ISO strings with
milliseconds. Imports validate every entry before asking for confirmation.
Unknown properties are discarded. Duplicate IDs, invalid dates, unsupported
versions, oversized fields/files, and inconsistent types reject the whole file.

Merging matches entries by ID. The latest `updatedAt` wins. If timestamps are
equal but content differs, both versions are preserved under separate IDs, and
the confirmation shows the count of additional conflict copies. Deterministic
conflict IDs make repeated imports idempotent; collisions are checked against
the full payload, so a hash collision cannot discard a version. Local edits
always advance the timestamp, including for imported future-dated records. A
timestamp that cannot advance within supported ISO years produces an explicit
error without altering the entry. Local language selection
is retained when merging an imported file. Deletions are not shared as tombstones:
importing an older backup can intentionally restore an entry deleted locally.
The merge description and count are displayed before any change is committed.

CSV includes English machine-readable column names and a UTF-8 byte-order mark
for spreadsheet compatibility. All cells are quoted, quotes are escaped, and
formula-like prefixes are neutralized with an apostrophe. A CSV is an export,
not a restorable JSON backup.

## Offline and deployment details

The service worker is registered with `./` scope. All asset URLs, the manifest
scope, and the start URL are relative, so the app works under a nested base such
as `/ProjectLongtail/field/`. It intercepts only known same-origin app-shell GET
requests within its scope. It does not cache research pages or user data.

Precache installation is atomic. The app reports readiness after its worker is
active. The worker claims open clients and serves its cached shell while offline.
Cache names include the deployment path; upgrading one deployment does not
delete a different deployment's cache. Increment the cache version (`v4` in this
release) in `service-worker.js` whenever a shell file changes, so installed clients receive the new
shell when their browser checks for an update. `tests/shell-version.test.mjs`
fails whenever a shell file changes, so the bump cannot be forgotten. Serve `service-worker.js` with
`Cache-Control: no-cache`. Serve other files normally; no custom server is needed.

## Verify

```sh
node --test tracks/02-pocketfield/tests/*.test.mjs
```

Tests cover Unicode round-trips, language completeness, validation and date
failures, entry/file limits, prototype-property stripping, deterministic merging,
search filters, and CSV formula neutralization. They use Node's built-in test
runner and do not access the network.

The repository's Playwright development dependency can additionally run the
browser integration suite. It starts its own temporary local server under a
nested base path and closes it afterward:

```sh
# Install Playwright's browser once if it is not already available.
npx playwright install chromium
node tracks/02-pocketfield/tests/browser-smoke.mjs
# Or use an existing working Chromium binary:
CHROMIUM_PATH=/path/to/chromium node tracks/02-pocketfield/tests/browser-smoke.mjs
```

This exercises actual offline reloads and writes, create/edit/search/filter,
delete/cancel/undo, JSON import and export, CSV safety, Vietnamese persistence,
375/320 px layouts, keyboard-operated Help and expandable details/backups,
multi-tab conflicts, corrupted data recovery, and storage failure.

Browser acceptance checklist (also suitable for Playwright):

1. Serve the integrated site at a nested base. Create a Vietnamese note and a
   supply, edit both, mark the supply collected, then filter outstanding supplies.
2. Reload and confirm the entries, completion state, and selected language remain.
3. Export JSON; delete an entry, cancel one deletion, confirm another, then undo.
   Import the backup and verify there are no duplicate entries.
4. Import malformed JSON and malicious HTML as text. Verify malformed backups
   are rejected and valid text is rendered inertly, without script execution.
5. Export a title beginning `=HYPERLINK(...)`; inspect CSV for the leading
   apostrophe and properly escaped quotes.
6. Wait for **Offline ready**, disable network, reload `/field/`, create
   another note, and reload again. Confirm the app and new note still work.
7. Simulate a `localStorage.setItem` failure and invalid saved JSON. Confirm the
   memory-only and recovery states describe actual persistence behavior.
8. Change saved data in a second tab. Confirm the first tab requests a reload
   and does not overwrite the newer copy.
9. Exercise the form, radio buttons, filters, modal, and undo with a keyboard.
   Check at 375 px width and with reduced motion enabled.

Real field testing should measure whether users can capture a note, find it,
prepare a supply list, and restore a backup without assistance. Start with
5–10 intended users on their actual devices; record failures before expanding
features. Downloads, generated code, and a passing test suite do not establish
adoption or real-world benefit.
