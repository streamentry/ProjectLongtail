import type { Entry } from './content';
import { absolute, dateISO, siteName, repository } from './site';

const urlFor = (url: string) => /^https?:\/\//.test(url) ? url : absolute(url);
export function siteSchema() {
  return { '@context': 'https://schema.org', '@graph': [
    { '@type': 'ResearchOrganization', '@id': `${absolute()}#organization`, name: siteName, url: absolute(), sameAs: [repository], description: 'An independent open lab for verifiable research, offline utilities, and open-source security methods.' },
    { '@type': 'WebSite', '@id': `${absolute()}#website`, name: siteName, url: absolute(), inLanguage: ['en', 'vi'], publisher: { '@id': `${absolute()}#organization` } },
  ] };
}
export function entrySchema(entry: Entry) {
  const url = absolute(`/${entry.collection}/${entry.id}/`);
  const common = {
    '@id': `${url}#work`, name: entry.data.title, headline: entry.data.title,
    description: entry.data.description, url, datePublished: dateISO(entry.data.published), dateModified: dateISO(entry.data.updated),
    author: entry.data.authors.map((author) => ({ '@type': author.name === siteName ? 'Organization' : 'Person', name: author.name, ...(author.url && { url: author.url }) })),
    publisher: { '@id': `${absolute()}#organization` }, inLanguage: 'en',
    license: 'https://creativecommons.org/licenses/by/4.0/', creativeWorkStatus: entry.data.status,
    citation: entry.data.citations.map((citation) => ({ '@type': 'CreativeWork', name: citation.title, url: citation.url })),
    keywords: entry.data.tags, isAccessibleForFree: true,
  };
  let work: Record<string, unknown> = { '@type': 'TechArticle', ...common };
  if (entry.collection === 'dossiers') work = { ...common, '@type': 'ScholarlyArticle', about: entry.data.condition };
  if (entry.collection === 'tools') work = { ...common, '@type': 'SoftwareApplication', license: 'https://opensource.org/license/mit', applicationCategory: 'ProductivityApplication', operatingSystem: 'Any modern browser', softwareVersion: entry.data.version, installUrl: urlFor(entry.data.appUrl), sameAs: entry.data.repository, inLanguage: entry.data.languages, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, subjectOf: { '@type': 'TechArticle', name: entry.data.title, url, license: 'https://creativecommons.org/licenses/by/4.0/' } };
  if (entry.collection === 'advisories') work = { ...work, about: entry.data.affected, ...(entry.data.cve && { identifier: entry.data.cve }) };
  const datasets = entry.data.datasets.map((dataset, index) => ({
    '@type': 'Dataset', '@id': `${url}#dataset-${index + 1}`, name: dataset.name, description: dataset.description,
    url: urlFor(dataset.url), license: 'https://creativecommons.org/licenses/by/4.0/', creator: common.author,
    dateModified: common.dateModified, isAccessibleForFree: true, isPartOf: { '@id': `${url}#work` },
    distribution: { '@type': 'DataDownload', contentUrl: urlFor(dataset.url), encodingFormat: dataset.format === 'CSV' ? 'text/csv' : dataset.format === 'JSONL' ? 'application/x-ndjson' : 'application/json' },
  }));
  const softwareSource = entry.collection === 'tools' ? [{ '@type': 'SoftwareSourceCode', '@id': `${url}#source`, name: `${entry.data.title} source code`, codeRepository: entry.data.repository, license: 'https://opensource.org/license/mit', programmingLanguage: ['JavaScript', 'HTML', 'CSS'], targetProduct: { '@id': `${url}#work` } }] : [];
  return { '@context': 'https://schema.org', '@graph': [work, ...softwareSource, ...datasets, { '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: absolute() },
    { '@type': 'ListItem', position: 2, name: entry.collection, item: absolute(`/${entry.collection}/`) },
    { '@type': 'ListItem', position: 3, name: entry.data.title, item: url },
  ] }] };
}
