import type { APIRoute } from 'astro';
import { entries } from '../utils/content';
import { catalogItem } from '../utils/catalog';
import { cleanMarkdown } from '../utils/markdown';
import { fieldGuides, viFieldGuide as vi } from '../utils/pocketfield';
import { absolute } from '../utils/site';
export const GET: APIRoute = async () => {
  const work = await entries();
  const output = ['# Project Longtail — published work', '', 'Original research text: CC BY 4.0. Third-party sources retain their own terms.', '', 'This compilation preserves research status and limitations. It is not medical advice, proof of clinical efficacy, an independent security audit, or evidence of user adoption.'];
  for (const entry of work) {
    const record = catalogItem(entry);
    output.push('', '---', '', `# ${record.title}`, '', `Canonical URL: ${record.url}`, `Track: ${record.track}`, `Evidence status: ${record.statusLabel}`, `Authors: ${record.authors.map((author) => author.name).join(', ')}`, `Published: ${record.published}`, `Updated: ${record.updated}`, `License: ${record.license}`, '', '## At a glance', '', ...record.summary.map((sentence) => `- ${sentence}`), '', cleanMarkdown(entry.body ?? ''), '', '## Scope and limitations', '', ...record.limitations.map((item) => `- ${item}`));
    if (record.datasets.length) output.push('', '## Open data', '', ...record.datasets.map((dataset) => `- [${dataset.name}](${dataset.url}): ${dataset.description} (${dataset.format}; ${dataset.license})${dataset.sha256 ? `; SHA-256 ${dataset.sha256}` : ''}`));
    output.push('', '## Sources and provenance', '', ...record.citations.map((citation) => `- [${citation.title}](${citation.url}) — ${citation.id}; accessed ${citation.accessed}.`), '', `Source repository: ${record.repository}`);
    if (record.review) output.push(`Review: ${record.review.reviewer}; ${record.review.reviewedAt}; ${record.review.artifactUrl}. Scope: ${record.review.scope}`);
    if (record.reproduction) output.push(`Reproduction: ${record.reproduction.command}. Expected: ${record.reproduction.expected}`);
  }
  output.push('', '---', '', `# ${vi.title}`, '', absolute(fieldGuides.vi), '', vi.description,
    '', ...vi.steps.map((step, i) => `${i + 1}. **${step.title}** — ${step.text}`),
    '', vi.privacy, '', vi.backup, '', vi.limits);
  return new Response(output.join('\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
