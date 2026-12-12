import { getCollection, type CollectionEntry } from 'astro:content';
export type Category = 'dossiers' | 'tools' | 'advisories';
export type Entry = CollectionEntry<Category>;
export async function entries() {
  const all = await Promise.all([getCollection('dossiers'), getCollection('tools'), getCollection('advisories')]);
  return all.flat().filter((entry) => !entry.data.draft).sort((a, b) => b.data.updated.getTime() - a.data.updated.getTime() || a.id.localeCompare(b.id));
}
