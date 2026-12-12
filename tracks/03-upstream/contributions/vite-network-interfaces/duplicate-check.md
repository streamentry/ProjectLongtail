# Candidate selection and duplicate check

Checked on 2026-12-12. The accepted scope is one locally prepared, bounded robustness contribution. The review found no matching Vite recovery patch in the searches below; this is a search result with limits, not proof that no related discussion exists anywhere.

## Selected candidate: Vite interface-enumeration exception

Current source inspected at [`b021d811b97b565993924d8711a1162926ad4d52`](https://github.com/vitejs/vite/commit/b021d811b97b565993924d8711a1162926ad4d52). Both interface-enumeration calls in `resolveServerUrls` were unguarded.

| Search or source | Finding |
| --- | --- |
| [`repo:vitejs/vite uv_interface_addresses`](https://github.com/vitejs/vite/issues?q=repo%3Avitejs%2Fvite+uv_interface_addresses) | No issue result returned. |
| [`repo:vitejs/vite "networkInterfaces" "throw"`](https://github.com/vitejs/vite/issues?q=repo%3Avitejs%2Fvite+%22networkInterfaces%22+%22throw%22) | No issue result returned. |
| [`repo:vitejs/vite "networkInterfaces" "catch"`](https://github.com/vitejs/vite/pulls?q=repo%3Avitejs%2Fvite+%22networkInterfaces%22+%22catch%22) | No PR result returned. |
| [`repo:vitejs/vite "resolveServerUrls"`](https://github.com/vitejs/vite/pulls?q=repo%3Avitejs%2Fvite+%22resolveServerUrls%22) | Results concerned labels, multiple certificates, or preview host selection; none repaired enumeration exceptions. |
| [`repo:vitejs/vite networkInterfaces`](https://github.com/vitejs/vite/pulls?q=repo%3Avitejs%2Fvite+networkInterfaces) | Related interface-label features, including #22830 and #22965; no matching recovery patch found. |
| [#22830](https://github.com/vitejs/vite/pull/22830) and [#22965](https://github.com/vitejs/vite/pull/22965) | Related network-interface-label work. The proposed change retains successful labeling and uses its existing unknown-label representation. |
| [#20707](https://github.com/vitejs/vite/pull/20707) | Multiple-certificate support. Existing certificate URL processing remains after fallback. |
| [#20496](https://github.com/vitejs/vite/pull/20496) | Correct preview-host selection. The proposed fallback uses the hostname already resolved by current code. |
| [#24024](https://github.com/vitejs/vite/pull/24024) | An unrelated CSS PR reports the same sandbox network-interface error during a full unit run on main and its branch. It does not change this error path. |

The compact machine-readable search snapshot is [source-check.json](source-check.json). The strongest evidence is the current-source local reproduction: the original compiled server crashes, and the patched server returns HTTP 200 under the same actual OS restriction.

## Rejected SVGO leads

These were investigated before selecting Vite to avoid creating a duplicate or an incompatible dependency update.

| Lead | Existing upstream evidence | Decision |
| --- | --- | --- |
| SVGO's css-select / css-what dependency advisories | [Issue #2349](https://github.com/svg/svgo/issues/2349) discusses css-select 7 and css-what 8.1 alongside the raised Node requirement. The inspected SVGO source still supports Node 16, while those new major versions require Node 20.19. | Do not propose an untested major upgrade that silently drops supported runtimes. No patch prepared. |
| CDATA parsing / serialization | [Issue #2343](https://github.com/svg/svgo/issues/2343), [PR #2344](https://github.com/svg/svgo/pull/2344), and overlapping [PR #2305](https://github.com/svg/svgo/pull/2305). | Existing proposed fixes; avoid a duplicate patch. |
| Nested SVG dimension behavior | [Issue #2217](https://github.com/svg/svgo/issues/2217), [PR #2225](https://github.com/svg/svgo/pull/2225), and closed duplicate [PR #2228](https://github.com/svg/svgo/pull/2228). | Existing proposed fix; avoid a duplicate patch. |

No SVGO vulnerability was newly disclosed, and no advisory identifier was assigned. The Vite candidate is explicitly a robustness fix; an optional metadata syscall failing locally is not, by itself, evidence of a remotely exploitable security issue.
