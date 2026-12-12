import type { APIRoute } from 'astro';
import { entries } from '../../utils/content';
import { catalogItem } from '../../utils/catalog';
import { absolute, siteName, siteDescription, dateISO } from '../../utils/site';
export const GET: APIRoute = async () => {
  const work = await entries();
  const data = { schemaVersion: '1.0', name: siteName, description: siteDescription, url: absolute(), license: 'CC-BY-4.0', updated: work.length ? dateISO(work[0].data.updated) : null, entries: work.map(catalogItem) };
  return new Response(JSON.stringify(data, null, 2), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
