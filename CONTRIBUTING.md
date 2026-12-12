# Contributing

Start with a reproducible problem and the smallest artifact someone else can
inspect. The project's three tracks have different evidence requirements;
passing a build is not the same as demonstrating impact.

## Local checks

Use the Node version in `.nvmrc` and Python 3.11 or newer:

```sh
npm ci
npx playwright install chromium
npm run verify
npm run test:lighthouse
```

Unit tests and builds do not need API credentials or access to scientific
services. Live retrieval is an explicit operation; keep fetched output in
ignored `reports/` until its rights, provenance, and interpretation are checked.

## Research entries

Add a lowercase-hyphen Markdown or MDX file to the appropriate content
collection in `apps/web/src/content/`. Supply the complete metadata schema,
exactly three summary statements, dates, source citations, limitations, and an
honest verification status. Use local dataset paths such as `/data/cmt1a/evidence.json`;
the build resolves them against the deployment base path.

Never upgrade `research-draft` to `externally-reviewed` without a real reviewer
and a linked review artifact. Keep pending evidence pending. Preserve negative
and null findings. Do not invent trial identifiers, CVEs, drug approvals,
maintainer acceptance, user counts, or search rankings.

## Software changes

Include a reproduction of the bug or a concrete acceptance path. Keep new
dependencies small and pinned in the lockfile. Preserve root and subpath
deployment, keyboard access, English/Vietnamese PocketField operation, and
offline behavior. Test persistence failures and malformed imports when changing
the data model.

Code uses MIT; original research and data annotations use CC BY 4.0. Preserve
third-party licenses. See `LICENSE` and `LICENSE-CONTENT.md`.
