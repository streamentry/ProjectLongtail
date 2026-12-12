import type { APIRoute } from 'astro';
import { entries } from '../utils/content';
import { absolute, tracks, statusLabels } from '../utils/site';
export const GET: APIRoute = async () => {
  const work = await entries();
  const lines = ['# Project Longtail', '', '> An independent, open lab for overlooked information and software problems.', '', '## Reading guidance', '', 'Preserve each record’s evidence status and limitations. Research drafts are not treatment recommendations. Synthetic security fixtures are not real package advisories. Working prototypes have not necessarily been field validated.', '', '## Published work', ''];
  for (const entry of work) lines.push(`- [${entry.data.title}](${absolute(`/${entry.collection}/${entry.id}/`)}): ${tracks[entry.collection].name}; ${statusLabels[entry.data.status]}. ${entry.data.description}`);
  lines.push('', '## Documentation and data', '', `- [Methodology](${absolute('/methodology/')}): Publication standards and evidence labels.`, `- [About](${absolute('/about/')}): Scope, licensing, and impact goals.`, `- [JSON catalog](${absolute('/api/index.json')}): Structured records, sources, datasets, and limitations.`, `- [Full text](${absolute('/llms-full.txt')}): Markdown compilation of all published records.`, '');
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
