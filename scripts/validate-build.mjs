import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { load } from 'cheerio';
import { createHash } from 'node:crypto';
import { pageMetadataProblems } from './page-metadata.mjs';

const root = fileURLToPath(new URL('../apps/web/dist/', import.meta.url));
const origin = new URL(process.env.SITE_URL || 'https://streamentry.github.io').origin;
const base = `/${(process.env.BASE_PATH ?? '/ProjectLongtail').replace(/^\/+|\/+$/g, '')}`.replace(/\/$/, '');
const home = `${origin}${base}/`;
const guides = { en: `${home}tools/pocketfield-notes/`, vi: `${home}vi/so-tay-thuc-dia/` };
const checked = [];
const pageMetadata = [];

async function filesIn(dir) {
  const result = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) result.push(...await filesIn(join(dir, entry.name)));
    else result.push(join(dir, entry.name));
  }
  return result;
}

const files = await filesIn(root);
const fileSet = new Set(files);
function localFile(url) {
  assert.equal(url.origin, origin, `Unexpected local origin ${url.href}`);
  assert.ok(!base || url.pathname === base || url.pathname.startsWith(`${base}/`), `Missing base path: ${url.href}`);
  const pathname = decodeURIComponent(url.pathname.slice(base.length)).replace(/^\/+/, '');
  const exact = join(root, pathname);
  if (fileSet.has(exact)) return exact;
  if (fileSet.has(join(exact, 'index.html'))) return join(exact, 'index.html');
  if (fileSet.has(`${exact}.html`)) return `${exact}.html`;
  throw new Error(`Broken internal link: ${url.href}`);
}

for (const file of files.filter((f) => f.endsWith('.html') && !relative(root, f).startsWith('field/'))) {
  const html = await readFile(file, 'utf8');
  const $ = load(html);
  const name = relative(root, file);
  const canonical = $('link[rel="canonical"]').attr('href');
  assert.ok(canonical, `${name}: missing canonical`);
  assert.ok(canonical.startsWith(home), `${name}: incorrect canonical ${canonical}`);
  assert.equal($('h1').length, 1, `${name}: expected one h1`);
  const language = name === 'vi/so-tay-thuc-dia/index.html' ? 'vi' : 'en';
  assert.equal($('html').attr('lang'), language, `${name}: language`);
  if (language === 'vi' || name === 'tools/pocketfield-notes/index.html') {
    assert.equal(canonical, guides[language], `${name}: guide canonical`);
    for (const [lang, href] of Object.entries(guides)) {
      const alternate = $(`link[rel="alternate"][hreflang="${lang}"]`);
      assert.equal(alternate.length, 1, `${name}: expected one ${lang} alternate`);
      assert.equal(alternate.attr('href'), href, `${name}: wrong ${lang} alternate`);
    }
  }
  assert.ok($('title').text().trim().length > 5, `${name}: title`);
  assert.ok(($('meta[name="description"]').attr('content') || '').length > 20, `${name}: description`);
  assert.equal($('meta[property="og:url"]').attr('content'), canonical, `${name}: OG URL`);
  assert.ok($('a[href="#main"]').length, `${name}: missing skip link`);
  assert.ok($('#main').length, `${name}: missing main landmark target`);
  if (name === '404.html') assert.match($('meta[name="robots"]').attr('content') || '', /noindex/);
  const ld = $('script[type="application/ld+json"]').toArray().flatMap((node) => {
    const value = JSON.parse($(node).text());
    return Array.isArray(value) ? value : value['@graph'] || [value];
  });
  assert.ok(ld.some((x) => x['@type'] === 'WebSite'), `${name}: WebSite schema`);
  assert.ok(ld.some((x) => ['Organization', 'ResearchOrganization'].includes(x['@type'])), `${name}: Organization schema`);
  for (const node of ld) {
    if (['ScholarlyArticle', 'TechArticle', 'SoftwareApplication'].includes(node['@type'])) {
      assert.ok(node.name || node.headline, `${name}: structured name`);
      assert.ok(node.license, `${name}: structured license`);
      assert.ok(node.datePublished && node.dateModified, `${name}: structured dates`);
      assert.ok(node.author, `${name}: structured authors`);
    }
  }
  let cssBytes = 0;
  const css = new Set();
  for (const node of $('a[href],link[href],script[src],img[src]').toArray()) {
    const attr = $(node).attr('href') || $(node).attr('src');
    if (!attr || /^(mailto:|tel:|data:)/.test(attr)) continue;
    const url = new URL(attr, canonical);
    if (url.origin !== origin) continue;
    const target = localFile(url);
    if ($(node).attr('rel') === 'stylesheet' && !css.has(target)) {
      css.add(target);
      cssBytes += (await stat(target)).size;
    }
    if (url.hash && target.endsWith('.html')) {
      const target$ = target === file ? $ : load(await readFile(target, 'utf8'));
      const id = decodeURIComponent(url.hash.slice(1));
      assert.ok(target$('[id]').toArray().some((element) => target$(element).attr('id') === id), `${name}: missing fragment ${url.href}`);
    }
  }
  const total = Buffer.byteLength(html) + cssBytes;
  assert.ok(total < 50 * 1024, `${name}: HTML+CSS ${total} exceeds 50 KiB`);
  const image = new URL($('meta[property="og:image"]').attr('content'), canonical);
  const png = await readFile(localFile(image));
  assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', `${name}: invalid PNG`);
  assert.equal(png.readUInt32BE(16), 1200, `${name}: OG width`);
  assert.equal(png.readUInt32BE(20), 630, `${name}: OG height`);
  checked.push({ page: name, htmlAndCssBytes: total });
  pageMetadata.push({
    name, canonical, title: $('title').text(), description: $('meta[name="description"]').attr('content'),
    noindex: /noindex/.test($('meta[name="robots"]').attr('content') || ''),
  });
}

const catalog = JSON.parse(await readFile(join(root, 'api/index.json'), 'utf8'));
assert.equal(catalog.schemaVersion, '1.0');
assert.equal(catalog.url, home);
assert.ok(catalog.entries.length >= 4, 'Expected complete release content');
assert.equal(new Set(catalog.entries.map((entry) => entry.id)).size, catalog.entries.length, 'Duplicate catalog IDs');
const concise = await readFile(join(root, 'llms.txt'), 'utf8');
const full = await readFile(join(root, 'llms-full.txt'), 'utf8');
for (const entry of catalog.entries) {
  const file = localFile(new URL(entry.url));
  assert.ok(fileSet.has(file));
  assert.ok(concise.includes(entry.url), `Missing llms index entry ${entry.id}`);
  assert.ok(full.includes(entry.url) && full.includes(entry.title), `Missing llms full entry ${entry.id}`);
  assert.equal(entry.summary.length, 3);
  assert.ok(entry.limitations.length > 0 && entry.citations.length > 0);
  for (const dataset of entry.datasets) {
    const url = new URL(dataset.url);
    // External data can be cited without making the deterministic build depend
    // on the remote service. This check makes no remote-availability claim.
    if (url.origin !== origin) continue;
    const file = localFile(url);
    if (dataset.sha256) {
      const hash = createHash('sha256').update(await readFile(file)).digest('hex');
      assert.equal(hash, dataset.sha256, `Dataset checksum mismatch: ${dataset.url}`);
    }
  }
  if (entry.status === 'externally-reviewed') assert.ok(entry.review?.artifactUrl, 'Review artifact required');
  if (entry.status === 'reproduced') assert.ok(entry.reproduction?.command, 'Reproduction command required');
}
assert.ok(!/^import .* from /m.test(full), 'MDX module code leaked into llms-full');
const sitemapIndex = await readFile(join(root, 'sitemap-index.xml'), 'utf8');
assert.ok(sitemapIndex.includes(`${home}sitemap-0.xml`));
const sitemap = load(await readFile(join(root, 'sitemap-0.xml'), 'utf8'), { xmlMode: true });
const sitemapUrls = new Set(sitemap('url > loc').toArray().map((node) => sitemap(node).text()));
assert.deepEqual(pageMetadataProblems(pageMetadata, sitemapUrls), [], 'Page metadata breaks docs/SEO-GEO.md');
assert.deepEqual(catalog.entries.find(entry => entry.id === 'tools/pocketfield-notes')?.guides, guides);
assert.ok(sitemapUrls.has(guides.vi), 'Missing Vietnamese guide in sitemap');
assert.ok(!sitemapUrls.has(`${home}field/`), 'App shell in sitemap');
assert.ok(concise.includes(guides.vi) && full.includes(guides.vi), 'Missing Vietnamese guide in discovery files');
assert.ok(full.includes('Sao lưu JSON'), 'Missing Vietnamese backup instructions');
for (const entry of catalog.entries) {
  assert.ok(sitemapUrls.has(entry.url), `Missing sitemap entry ${entry.url}`);
  const node = sitemap('url').toArray().find((item) => sitemap(item).find('loc').text() === entry.url);
  assert.ok(sitemap(node).find('lastmod').text().startsWith(entry.updated), `Incorrect lastmod ${entry.url}`);
}
assert.ok(![...sitemapUrls].some((url) => /404|\/api\/|\/og\//.test(url)), 'Non-content route in sitemap');
const robots = await readFile(join(root, 'robots.txt'), 'utf8');
assert.ok(robots.includes(`${home}sitemap-index.xml`));
for (const bot of ['Googlebot', 'OAI-SearchBot', 'GPTBot', 'PerplexityBot', 'ClaudeBot']) assert.ok(robots.includes(bot), `Missing bot policy ${bot}`);
const manifest = JSON.parse(await readFile(join(root, 'field/manifest.webmanifest'), 'utf8'));
assert.ok(!manifest.start_url.startsWith('/'), 'PWA start_url must remain relative');
assert.ok(!manifest.scope.startsWith('/'), 'PWA scope must remain relative');
console.table(checked);
console.log(`Validated ${checked.length} pages and ${catalog.entries.length} catalog entries: links, fragments, JSON-LD, dates, PNGs, sitemaps, crawler files, base paths, size budgets, and unique page metadata.`);
