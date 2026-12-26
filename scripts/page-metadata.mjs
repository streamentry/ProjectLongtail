// docs/SEO-GEO.md: every indexable page has its own title, description and canonical
// URL, and the sitemap lists exactly the indexable pages. Each page is
// { name, title, description, canonical, noindex }.
const words = (value) => value.trim().replace(/\s+/g, ' ').toLowerCase();
const comparable = { title: words, description: words, canonical: (value) => value };

export function pageMetadataProblems(pages, sitemapUrls) {
  const indexable = pages.filter((page) => !page.noindex);
  const repeated = Object.entries(comparable).flatMap(([field, normalize]) => indexable.flatMap((page, index) => {
    const first = indexable.slice(0, index).find((other) => normalize(other[field]) === normalize(page[field]));
    return first ? [`${page.name}: same ${field} as ${first.name}`] : [];
  }));
  const canonicals = new Set(pages.map((page) => page.canonical));
  return [
    ...repeated,
    ...indexable.filter((page) => !sitemapUrls.has(page.canonical)).map((page) => `${page.name}: indexable page missing from the sitemap`),
    ...pages.filter((page) => page.noindex && sitemapUrls.has(page.canonical)).map((page) => `${page.name}: noindex page listed in the sitemap`),
    ...[...sitemapUrls].filter((url) => !canonicals.has(url)).map((url) => `sitemap lists ${url}, which is not the canonical URL of a checked page`),
  ];
}
