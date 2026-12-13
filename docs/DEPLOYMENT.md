# Deployment and rollback

## Current host: GitHub Pages

The repository owner enabled publishing in
[PR #10](https://github.com/streamentry/ProjectLongtail/pull/10).
The site is <https://streamentry.github.io/ProjectLongtail/> and the app is
<https://streamentry.github.io/ProjectLongtail/field/>. See the
[hosted release record](HOSTED_RELEASE.md) for the deployed revision, live
observations, and remaining device-specific acceptance limits.

The [Pages workflow](../.github/workflows/pages.yml) runs on main pushes and
manual dispatch from main. It calls the reusable Web quality and Research
pipelines workflows at the same commit. Only after both succeed does it download
the verified `longtail-static-site` artifact from that run, package it for Pages,
and deploy. Pull-request verification remains separate and cannot publish.
Publishing permissions are limited to the deployment job.

Lighthouse keeps each attempt's HTML, JSON, and scores. A single performance
retry retains the initial result and does not diagnose its cause. Accessibility,
best-practices, and SEO failures cannot be retried into a passing release.
Thresholds remain performance at least 95, with the other categories at 100.

Cloudflare and custom-domain setup are future options, described below. This
runbook does not claim that either has been configured or deployed.

## Build contract

Use Node 24.24.0 and `npm ci`. `SITE_URL` is an HTTP(S) origin without a path,
query, or fragment. `BASE_PATH` is `/` for a root deployment or a prefix such as
`/ProjectLongtail`. Configure these values in the hosting build environment.

```sh
npm ci
SITE_URL=https://your-actual-host.example BASE_PATH=/ npm run build
SITE_URL=https://your-actual-host.example BASE_PATH=/ npm run validate
```

Replace the example host before deploying. Output is `apps/web/dist`; use the
repository root as the build working directory, because preparation also reads
`tracks/` and `data/`. The build never calls a scientific API or a model.

## Cloudflare Workers static assets

As checked on 2026-12-12, Cloudflare's Astro Pages guide directs new projects to
Workers. `wrangler.toml` serves the static output without a server-side Astro
adapter, database, or custom Worker program.

After configuring the actual origin and building, use an authorized account:

```sh
npx wrangler@4.173.1 login
npx wrangler@4.173.1 deploy
```

For CI, supply `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` through the
host's secret store. Never commit them. Use documented deployment permissions
for the chosen account. This repository assumes no account ID or domain ownership.

If the first deployment assigns a new `workers.dev` host, rebuild with it as
`SITE_URL` and redeploy before announcing the URL. A preview with the wrong
canonical origin is not a finished production deployment.

## Existing Cloudflare Pages project

Use repository root, build command `npm run build`, output `apps/web/dist`,
Node 24.24.0, `SITE_URL` set to the actual public origin, and `BASE_PATH=/`.
Enable Git integration on the intended production branch after the quality
gates pass. This static project does not require Cloudflare Functions.

## Other static hosts and subpaths

The output works on hosts with HTML directory indexes and actual 404 responses.
For a GitHub Pages project:

```sh
SITE_URL=https://streamentry.github.io BASE_PATH=/ProjectLongtail npm run build
SITE_URL=https://streamentry.github.io BASE_PATH=/ProjectLongtail npm run validate
```

The existing Pages workflow publishes the verified artifact for this repository.
For a different repository or account, Pages must be enabled separately by an
account with settings access. Build variables alone do not enable hosting.

`robots.txt` applies at an origin's root. A generated
`/ProjectLongtail/robots.txt` is informational on a subpath host; crawlers do not
treat it as the root policy. Canonicals and sitemap links remain valid under the
prefix. Prefer a dedicated origin for production crawler control.

## Acceptance after deployment

1. Open home and one page from each track on the actual public host.
2. Check HTTP 200 for the JSON catalog, both `llms` files, sitemap index, and an OG PNG.
3. Inspect canonical links and JSON-LD: first-party URLs must use that host.
4. Check a missing path returns HTTP 404 with a useful recovery page.
5. Open `field/` over HTTPS, wait for offline readiness, disconnect, reload,
   create a note, reload again, and export a JSON backup.
6. Record the deployment URL, tested commit, time, and result in the release record.

## Updates and rollback

Build committed states with `npm ci`; do not hand-edit generated HTML. The
PocketField service worker controls only `field/`. Change its cache version when
cached assets change; test updating an installed app while retaining records.

Restore the prior verified deployment in the host dashboard, or rebuild and
redeploy its Git commit. If a future version migrates the data schema, retain a
reader for the newer schema during rollback; reverting code must not erase data.

## References

- [Cloudflare Astro guidance](https://developers.cloudflare.com/pages/framework-guides/deploy-an-astro-site/)
- [Workers static assets](https://developers.cloudflare.com/workers/static-assets/)
- [Static deployment guide](https://developers.cloudflare.com/workers/static-assets/get-started/)
- [Astro configuration](https://docs.astro.build/en/reference/configuration-reference/)
