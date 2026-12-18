# Discovery baseline

Registered 2026-12-18 in Asia/Ho_Chi_Minh before the first run of this panel.
The [six questions](queries.json) cover two research decisions and using a
field notebook without a connection. They are editorial choices based on
published work. Search demand and use by actual participants remain unknown.
Keep all six, including misses. Register changes in a new panel before testing.

## How to repeat the retrieval check

1. Record the deployed site commit, read the exact strings from the JSON,
   and submit each separately to ChatGPT web search using
   `system1_search_query` with a medium response. Supply no domain, date,
   quotation marks, brand name, localization or extra keywords.
2. Keep the first three distinct web result URLs in returned order, before
   any follow-up searches. Count an exact target after dropping fragments,
   query strings and the final slash. Resolve the target path relative to
   `https://streamentry.github.io/ProjectLongtail/` by removing the initial
   slash first. Preserve other project hits separately. A GitHub source page
   or another repository hosted on the same domain is a different result.
3. Record date, time zone, provider, known location or unknown, site
   version and result URLs. Mark errors and fewer than three distinct
   results as incomplete. Do not drop, replace or count them as misses.
4. Repeat on a later date with the same settings. Keep both runs. A new
   service or market belongs in its own series.

## Limits

This measures which sources a search tool surfaced for a question. The
provider can mix and reorder results and does not expose the searcher's
location. The market column describes the intended audience only. This
run cannot establish Google rank, an AI answer citation, absence from an
index, or adoption.

For the separate [mission measure](../MISSION_STATUS.md), keep organic
results and AI answers apart. On an observed search results page record
engine, date, language, actual market, device, ordered unpaid URLs and
position. For a fresh unseeded AI answer record model, date, locale,
first three distinct cited sources in order and the claim each supports.
Retain the original public result or a redacted capture. Report each query
and channel separately. Repeat a hit on a different day before describing
it as stable. A retrieved link alone does not count as a citation.

## Vietnamese entry points

Before collecting results we checked the published source. The project
[excludes the app shell from its sitemap](../../apps/web/astro.config.mjs)
and [disallows that path in its own crawler file](../../apps/web/src/pages/robots.txt.ts).
The latter only governs a host if served at the origin root. Retain the
original F2 and F3 direct-app targets. Separately track the existing
English guide at `/tools/pocketfield-notes/` and the proposed Vietnamese
guide at `/vi/so-tay-thuc-dia/` for those two queries. Use the same matching
rule and flag an unpublished guide as unavailable. Report secondary results
separately so a guide cannot appear as a direct-app hit.

## First observation

The [December 18 results](2026-12-18.json) cover all six questions and
retain the first three distinct URLs for each. No project URL appeared
in those positions (0/6). W2 returned two variants of the same registry
URL, so we retained its first instance and then the next distinct results.
The Vietnamese guide was unavailable during this baseline.

- [Question registration](https://github.com/streamentry/ProjectLongtail/commit/66b86f6443d0ab230c5fe101be9ad37a41c09273)
- [Final procedure before measurement](https://github.com/streamentry/ProjectLongtail/commit/3cad27088ced6170ed3b68f64d3647b2f7d50357)
- [Site deployment at measurement](https://github.com/streamentry/ProjectLongtail/actions/runs/50115485036)

The six misses justify testing whether people can find a relevant entry
point in their language. This single observation cannot explain the misses
or measure the effect of changing a page.
