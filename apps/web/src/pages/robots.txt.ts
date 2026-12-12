import type { APIRoute } from 'astro';
import { absolute, base } from '../utils/site';
export const GET: APIRoute = () => {
  const rules = ['# Project Longtail crawler policy', '# This file is authoritative only when served at the origin root.', '# A project/subpath host may apply its own origin-level robots.txt.', ''];
  for (const agent of ['*', 'Googlebot', 'OAI-SearchBot', 'GPTBot', 'PerplexityBot', 'ClaudeBot']) rules.push(`User-agent: ${agent}`, `Allow: ${base || '/'}`, `Disallow: ${base}/field/`, '');
  rules.push(`Sitemap: ${absolute('/sitemap-index.xml')}`, `# Research index: ${absolute('/llms.txt')}`, '');
  return new Response(rules.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
