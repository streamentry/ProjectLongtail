import type { APIRoute, GetStaticPaths } from 'astro';
import { Resvg } from '@resvg/resvg-js';
import { resolve } from 'node:path';
import { entries } from '../../utils/content';
import { tracks, dateLabel } from '../../utils/site';
import { viFieldGuide } from '../../utils/pocketfield';

export const getStaticPaths: GetStaticPaths = async () => [
  { params: { slug: 'vi/so-tay-thuc-dia' }, props: { title: viFieldGuide.title, track: 'Hướng dẫn tiếng Việt', date: viFieldGuide.updated } },
  { params: { slug: 'default' }, props: { title: 'Small problems. Serious work.', track: 'An independent, open lab', date: 'Research / Tools / Open source' } },
  ...(await entries()).map((entry) => ({ params: { slug: `${entry.collection}/${entry.id}` }, props: { title: entry.data.title, track: tracks[entry.collection].name, date: dateLabel(entry.data.updated) } })),
];
const escape = (value: string) => value.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[char]!));
function wrap(title: string) {
  const result: string[] = [];
  let line = '';
  for (const word of title.split(/\s+/)) {
    if ((line + ' ' + word).trim().length > 34 && line) { result.push(line); line = word; } else line = (line + ' ' + word).trim();
  }
  if (line) result.push(line);
  return result;
}
export const GET: APIRoute = ({ props }) => {
  const title = String(props.title); const lines = wrap(title); const size = lines.length > 3 ? 48 : 58;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630"><rect width="1200" height="630" fill="#f6f3e9"/><rect x="0" y="0" width="18" height="630" fill="#193c32"/><circle cx="1070" cy="90" r="160" fill="#e1e8d4"/><path d="M1034 62v132h116M1072 62v94h78M1110 62v56h40" stroke="#45643b" stroke-width="15" fill="none"/><text x="73" y="89" fill="#193c32" font-family="DejaVu Sans" font-size="24">PROJECT LONGTAIL</text><text x="73" y="145" fill="#657653" font-family="DejaVu Sans" font-size="21">${escape(String(props.track).toUpperCase())}</text>${lines.map((line, i) => `<text x="70" y="${247 + i * (size + 13)}" fill="#193c32" font-family="DejaVu Sans" font-size="${size}" font-weight="bold">${escape(line)}</text>`).join('')}<line x1="74" y1="535" x2="1126" y2="535" stroke="#c4ccba"/><text x="74" y="579" fill="#596b4c" font-family="DejaVu Sans" font-size="20">${escape(String(props.date))}</text><text x="1126" y="579" fill="#596b4c" font-family="DejaVu Sans" text-anchor="end" font-size="20">OPEN. INSPECTABLE. USEFUL.</text></svg>`;
  // npm workspace scripts and Astro run with apps/web as the project directory.
  // Resolve against that directory instead of the temporary bundled module URL.
  const renderer = new Resvg(svg, { font: { fontFiles: [resolve('assets/DejaVuSans.ttf')], loadSystemFonts: false, defaultFontFamily: 'DejaVu Sans' } });
  return new Response(new Uint8Array(renderer.render().asPng()), { headers: { 'Content-Type': 'image/png' } });
};
