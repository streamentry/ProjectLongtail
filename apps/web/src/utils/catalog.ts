import type { Entry } from './content';
import { absolute, dateISO, tracks, statusLabels } from './site';
import { fieldGuides } from './pocketfield';
export function catalogItem(entry: Entry) {
  const data = entry.data;
  const resolve = (url: string) => /^https?:\/\//.test(url) ? url : absolute(url);
  return {
    id: `${entry.collection}/${entry.id}`, slug: entry.id, collection: entry.collection,
    track: tracks[entry.collection].name, title: data.title, description: data.description,
    url: absolute(`/${entry.collection}/${entry.id}/`), published: dateISO(data.published), updated: dateISO(data.updated),
    authors: data.authors, status: data.status, statusLabel: statusLabels[data.status], summary: data.summary,
    tags: data.tags, citations: data.citations.map((citation) => ({ ...citation, accessed: dateISO(citation.accessed) })),
    license: data.license, datasets: data.datasets.map((dataset) => ({ ...dataset, url: resolve(dataset.url) })),
    limitations: data.limitations, repository: data.repository,
    ...(data.review && { review: { ...data.review, reviewedAt: dateISO(data.review.reviewedAt) } }),
    ...(data.reproduction && { reproduction: data.reproduction }),
    ...(entry.collection === 'tools' && { appUrl: resolve(entry.data.appUrl), version: entry.data.version, languages: entry.data.languages, offline: entry.data.offline, softwareLicense: 'MIT' }),
    ...(entry.collection === 'tools' && entry.id === 'pocketfield-notes' && {
      guides: { en: absolute(fieldGuides.en), vi: absolute(fieldGuides.vi) },
    }),
    ...(entry.collection === 'dossiers' && { condition: entry.data.condition, identifiers: entry.data.identifiers, evidenceLevel: entry.data.evidenceLevel }),
    ...(entry.collection === 'advisories' && { affected: entry.data.affected, severity: entry.data.severity, ...(entry.data.cve && { cve: entry.data.cve }), ...(entry.data.patchUrl && { patchUrl: entry.data.patchUrl }) }),
  };
}
