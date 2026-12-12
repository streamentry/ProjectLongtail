# Vite: keep a listening server usable when interface enumeration fails

**Status: confirmed locally; patch prepared; not submitted or accepted upstream.** This is a robustness contribution. It does not establish a security vulnerability and does not increment Project Longtail's accepted security-patch count.

Prepared on 2026-12-12 against [vitejs/vite](https://github.com/vitejs/vite), commit [`b021d811b97b565993924d8711a1162926ad4d52`](https://github.com/vitejs/vite/commit/b021d811b97b565993924d8711a1162926ad4d52), whose Vite package version is 8.4.2. The patch changes two upstream files; it adds 16 production lines and removes 3, plus 72 test lines. No dependency or lockfile changes are required.

## Observed problem

Vite resolves local and network URLs after its HTTP server starts listening. [`resolveServerUrls`](https://github.com/vitejs/vite/blob/b021d811b97b565993924d8711a1162926ad4d52/packages/vite/src/node/utils.ts) calls `os.networkInterfaces()` without recovery both for wildcard URL discovery and for explicit non-loopback interface labels. An environment can allow an HTTP listener while restricting interface enumeration. In this environment the latter throws `ERR_SYSTEM_ERROR` with `info.syscall` equal to `uv_interface_addresses`.

The unmodified, compiled Vite server terminated from that call after binding to `0.0.0.0`. The same error also caused one existing upstream utility test to fail. The independently published [Vite PR #24024](https://github.com/vitejs/vite/pull/24024), about CSS sourcemaps, reports a sandbox network-interface error in its full unit run on main and its branch; it does not repair URL discovery. The local before/after experiment is the direct evidence for this candidate.

No external application was scanned or attacked. The reproducer creates a disposable HTML fixture, starts a local server, requests it over loopback, closes the server, and removes the fixture. The simulated variant makes only the optional OS-enumeration call throw.

## Proposed behavior

The patch catches an exception from the optional interface-enumeration call. It preserves the URL that is already known from the configured host and listener port. Successful enumeration retains the existing path and interface labels.

| Host case when enumeration throws | Result after the patch |
| --- | --- |
| Wildcard (`undefined`, `0.0.0.0`, or `::`) | Keep the resolved localhost URL with the configured protocol, port, and base. Network discovery is unavailable. |
| Explicit non-loopback IPv4, IPv6, or hostname | Keep the explicit URL; its interface name is `undefined`. |
| Explicit loopback | Do not enumerate interfaces; keep the existing local URL. |

Certificate-derived URLs continue through the existing code. The change does not alter binding, host validation, access checks, or permissions. It cannot discover LAN addresses when the OS refuses to enumerate them.

Seven added regression cases cover the three wildcard hosts, explicit IPv4/IPv6/hostname cases, and avoidance of enumeration for loopback. The existing successful-enumeration and interface-name tests remain. The relevant logger suite confirms that unknown interface labels are supported.

## Recorded verification

Environment: Linux x64, Node 24.24.0, libuv 1.52.1, pnpm 12.26.0 as required by the pinned upstream package, Vitest 5.1.2.

| Check | Before production fix | After production fix |
| --- | --- | --- |
| Utilities suite with the seven regression cases | 140 passed, 7 failed, 1 skipped | 147 passed, 0 failed, 1 skipped |
| Utilities and logger suites together | Not run together before the fix | 153 passed, 0 failed, 1 skipped |
| Built server, actual enumeration restriction | Process exits 1 with `uv_interface_addresses` | HTTP 200, localhost URL retained |
| Built server, `--simulate` | Expected to reproduce the same exception; not separately recorded before the fix | HTTP 200, localhost URL retained |
| Full Vite package bundle and declaration/type build | Passed | Passed |
| Oxfmt / Oxlint on both changed files | Not a baseline gate | Passed |
| Whitespace and clean-baseline patch application | — | Passed |

The six added non-loopback/wildcard cases failed before the source fix. The seventh added case, proving loopback avoids enumeration, already passed. The seventh baseline failure came from an existing upstream test that hit this environment's real OS restriction. The initial parameterized tests were subsequently changed to equivalent `for...of` registration to comply with upstream lint rules.

Logs are in [evidence/](evidence/); absolute checkout prefixes are replaced with `<CHECKOUT>`. The full monorepo's browser, ecosystem, and platform matrix was not run. The patch is locally verified, with acceptance and broader compatibility review still belonging to upstream maintainers.

## Reproduce and review

The following assumes a fresh local checkout and a POSIX shell. Set `CONTRIBUTION` to this directory's absolute path. The test dependency install uses the upstream lockfile and skips unnecessary browser downloads.

```sh
CONTRIBUTION=/absolute/path/to/vite-network-interfaces
git clone https://github.com/vitejs/vite.git vite-review
cd vite-review
git checkout --detach b021d811b97b565993924d8711a1162926ad4d52
PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npx --yes pnpm@12.26.0 install --frozen-lockfile --filter @vitejs/vite-monorepo --filter vite
npx --yes pnpm@12.26.0 --filter vite run build
node "$CONTRIBUTION/reproduce.mjs" "$PWD" --simulate
```

The final command should fail on the original source. `--simulate` makes the regression portable to hosts where enumeration succeeds. Without that flag, the fixture uses the actual OS; on a healthy unrestricted host it allows normal network URLs instead of incorrectly requiring an empty list.

Apply only the regression tests first to see the failures before changing production code:

```sh
git apply --include=packages/vite/src/node/__tests__/utils.spec.ts "$CONTRIBUTION/upstream.patch"
npx --yes pnpm@12.26.0 run test-unit packages/vite/src/node/__tests__/utils.spec.ts
```

Then apply the production fix and rerun:

```sh
git apply --include=packages/vite/src/node/utils.ts "$CONTRIBUTION/upstream.patch"
npx --yes pnpm@12.26.0 run test-unit packages/vite/src/node/__tests__/utils.spec.ts packages/vite/src/node/__tests__/logger.spec.ts
npx --yes pnpm@12.26.0 exec oxfmt --check packages/vite/src/node/utils.ts packages/vite/src/node/__tests__/utils.spec.ts
npx --yes pnpm@12.26.0 exec oxlint packages/vite/src/node/utils.ts packages/vite/src/node/__tests__/utils.spec.ts
npx --yes pnpm@12.26.0 --filter vite run build
node "$CONTRIBUTION/reproduce.mjs" "$PWD" --simulate
node "$CONTRIBUTION/reproduce.mjs" "$PWD"
```

To apply the complete patch in one step instead, use `git apply "$CONTRIBUTION/upstream.patch"` on an unmodified pinned checkout. Do not apply both the split and full forms to the same tree.

## Upstream review and submission boundary

The [duplicate check](duplicate-check.md) records queries, related work, and rejected leads as of 2026-12-12. Search indexing and subsequent commits can change; repeat the check before submission. This packet is evidence for review, not a claim that maintainers requested or approved this exact fallback policy.

The patch and this packet were prepared with AI assistance. Vite's [contribution policy at the pinned commit](https://github.com/vitejs/vite/blob/b021d811b97b565993924d8711a1162926ad4d52/CONTRIBUTING.md#ai-policy) asks contributors to understand and explain their changes and write external discussion in their own words. A person proposing this change should inspect the diff, reproduce it, assess the fallback, and write the actual submission text. No issue, pull request, external message, or commit has been created for this candidate.

## License and integrity

The patch includes Vite source context; its [upstream MIT notice](UPSTREAM_LICENSE.txt)
is preserved. Original patch code and the reproducer use MIT; original research
notes use the repository's content license. `SHA256SUMS.json` records the files in
this packet. These checksums detect changed or missing files; they do not
authenticate the claimed experiments or establish maintainer acceptance.
