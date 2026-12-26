# SEO and GEO rules

Follow these rules when you add or change a public page. SEO is being found in
search results. GEO (generative engine optimization) is being found and cited in
AI answers. Google treats them as the same work, because its AI answers draw on its
normal search index. No rule here can promise indexing, ranking or a citation, so
never report one unless you have observed it.

## In this repository

- `npm run validate` checks canonicals, descriptions, JSON-LD, dates, links, the sitemap,
  `llms.txt` and size budgets. It also fails if two indexable pages share a title or
  description, or if the sitemap and the indexable pages differ. `npm run test:lighthouse`
  checks page quality. Never weaken them to pass. The content rules below need a review.
- Dossiers name the disease, gene and drug with their OMIM, PubMed and Open Targets IDs
  as text, and say in the description that they are research evidence, not medical advice.
  The build rejects a dossier description without the words "not medical advice".
- Tool pages state offline and backup limits next to the benefit. English and Vietnamese
  pages say the same thing.
- Security advisories are published, listed in the sitemap and sent to IndexNow only after
  coordinated disclosure. A search engine cannot be made to forget a page quickly.
- The PocketField app under `/field/` is a tool, not a landing page, and stays out of the
  sitemap.

## Content

1. **One page, one question.** Give each page a single topic that a real reader has.
   Do not make extra pages for different wordings of the same question; Google's
   spam policy covers that.
2. **Answer first.** Put the direct answer or finding in the opening paragraph, then
   the evidence, then the limits. Use headings that say what the section contains.
3. **Publish what only this project can.** Original data, methods, negative results
   and first-hand checks are worth citing. A summary of other pages is not.
4. **Make claims citable.** State the number, unit, date and source next to the claim,
   so a quoted sentence stays true on its own. Link to the primary source.
5. **Keep the uncertainty in the sentence.** Titles, descriptions and structured data
   must be no stronger than the page: a draft is called a draft everywhere.
6. **Say who and when.** Show the responsible author or project, how AI was used, and
   a real last-changed date. Never change a date without changing the content.
7. **Write for people.** Do not add keyword lists, split text into fragments, write
   separate text for AI systems, hide text, or address instructions to AI models.

## Every indexable page

8. Has a unique, specific `<title>` and meta description, one `<h1>`, and the correct
   `lang` on `<html>`.
9. Has one absolute, self-referencing canonical URL. Translations link to each other
   with `hreflang`.
10. Has its main text in the HTML, readable without JavaScript, and is reachable
    through ordinary links.
11. Has JSON-LD that describes only what is visible on the page. Never mark up
    ratings, reviews, credentials or results that do not exist.
12. Has Open Graph title, description, URL and image, and useful `alt` text on images
    that carry meaning.
13. Keeps its URL. If a page must move, leave a redirect and update internal links.

Drafts, previews, duplicates and error pages use `noindex` and stay out of the sitemap.
Do not block them in `robots.txt`, or crawlers cannot see the `noindex`.

## Discovery

14. **Sitemap:** list only canonical, indexable pages. `lastmod` must be the date the
    content really changed.
15. **robots.txt:** crawlers read only `https://streamentry.github.io/robots.txt`. A file
    under this project's path has no effect on them, so submit the sitemap directly in
    Google Search Console and Bing Webmaster Tools.
16. **AI crawlers:** search and training crawlers are separate choices. `OAI-SearchBot`,
    `Claude-SearchBot` and `PerplexityBot` affect AI search; `GPTBot`, `ClaudeBot` and
    `Google-Extended` concern model training or use. Changing the training choice is the
    owner's decision.
17. **llms.txt:** optional. Google Search ignores it. Generate it from the same content as
    the pages if the site has one, and never treat it as a substitute for good pages.

## IndexNow

The deployment workflow tells IndexNow search engines, including Bing, Yandex and
Naver, about changes. Google does not take part.

- Before deploying, CI compares the new build with the live site and plans only the
  pages that were added, changed or removed. Styling-only changes are ignored.
- After a successful deployment, the `Notify IndexNow` job sends that plan. If nothing
  changed, it sends nothing.
- A failed notification never undoes a deployment. If sending failed, re-run only that job
  within 7 days to send the same plan. Do not re-run the whole workflow: the site is
  already updated, so a new plan would be empty. If planning itself failed, there is
  nothing to re-send, and the sitemap covers those pages.
- `HTTP 200` or `202` means the URLs were received, not that they were indexed.
- The key file at the site root is served publicly, so it is not a secret. Keep exactly
  one and do not rotate it without a reason.

Preview a plan without sending anything:

```sh
node scripts/indexnow.mjs plan apps/web/dist https://streamentry.github.io/ProjectLongtail/ /tmp/indexnow-plan.json
```

## Measuring

Use Search Console (including its generative AI reports) and Bing Webmaster Tools (AI
Performance). Record the date and what was seen. Do not add tracking to measure this.

## Sources

Checked on 23 December 2026. Check them again before changing a rule.

- [Google: optimizing for generative AI features](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)
- [Google: spam policies](https://developers.google.com/search/docs/essentials/spam-policies)
- [IndexNow: documentation](https://www.indexnow.org/documentation) and [FAQ](https://www.indexnow.org/faq)
- [Bing: sitemaps and dates in AI search](https://blogs.bing.com/webmaster/July-2025/Keeping-Content-Discoverable-with-Sitemaps-in-AI-Powered-Search)
- [OpenAI crawlers](https://developers.openai.com/api/docs/bots), [Anthropic crawlers](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler) and [Perplexity crawlers](https://docs.perplexity.ai/guides/bots)
