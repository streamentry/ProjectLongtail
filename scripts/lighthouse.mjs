import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile, stat } from 'node:fs/promises';
import { join, resolve, relative, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import lighthouse from 'lighthouse';

const root = fileURLToPath(new URL('../apps/web/dist/', import.meta.url));
const reportDir = fileURLToPath(new URL('../.lighthouseci/', import.meta.url));
const base = `/${(process.env.BASE_PATH ?? '/ProjectLongtail').replace(/^\/+|\/+$/g, '')}`.replace(/\/$/, '');
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.txt': 'text/plain', '.xml': 'application/xml' };
const server = createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    if (base && !pathname.startsWith(`${base}/`)) { response.writeHead(404).end(); return; }
    const path = resolve(root, `.${pathname.slice(base.length) || '/'}`);
    const inside = relative(root, path);
    if (inside === '..' || inside.startsWith('../')) { response.writeHead(400).end(); return; }
    let file = path;
    try { if ((await stat(path)).isDirectory()) file = join(path, 'index.html'); }
    catch { response.writeHead(404, { 'Content-Type': 'text/html' }).end(await readFile(join(root, '404.html'))); return; }
    response.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream' }).end(await readFile(file));
  } catch { response.writeHead(400).end(); }
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const address = server.address();
const origin = `http://127.0.0.1:${address.port}${base}/`;
await mkdir(reportDir, { recursive: true });
const portServer = createServer();
await new Promise((resolve) => portServer.listen(0, '127.0.0.1', resolve));
const debugPort = portServer.address().port;
await new Promise((resolve) => portServer.close(resolve));
let browser;
const summaries = [];
try {
  browser = await chromium.launch({
    headless: true,
    ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}),
    args: ['--no-sandbox', '--disable-dev-shm-usage', `--remote-debugging-port=${debugPort}`, '--remote-debugging-address=127.0.0.1'],
  });
  for (const [name, path] of [
    ['home', ''],
    ['dossier', 'dossiers/cmt1a-ascorbic-acid-evidence-audit/'],
    ['wolfram-dossier', 'dossiers/wolfram-dantrolene-replication-audit/'],
    ['pocketfield', 'field/'],
  ]) {
    let result;
    let scores;
    for (let attempt = 1; attempt <= 2; attempt++) {
      result = await lighthouse(new URL(path, origin).href, {
        port: debugPort, output: ['html', 'json'], logLevel: 'error',
        onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
      });
      assert.ok(result && !result.lhr.runtimeError, `${name}: Lighthouse did not complete`);
      scores = Object.fromEntries(Object.entries(result.lhr.categories).map(([key, value]) => [key, value.score]));
      if (scores.performance >= 0.95) break;
      if (attempt < 2) console.log(`${name} retry after shared-runner perf jitter:`, scores.performance);
    }
    await writeFile(join(reportDir, `${name}.html`), result.report[0]);
    await writeFile(join(reportDir, `${name}.json`), result.report[1]);
    summaries.push({ page: name, ...scores });
    console.log(name, scores);
    assert.ok(scores.performance >= 0.95, `${name}: performance below 95`);
    for (const category of ['accessibility', 'best-practices', 'seo']) {
      assert.equal(scores[category], 1, `${name}: ${category} below 100`);
    }
  }
  await writeFile(join(reportDir, 'summary.json'), JSON.stringify({ measurement: 'Local simulated-mobile Lighthouse lab run; not real-user Core Web Vitals.', scores: summaries }, null, 2));
} finally {
  if (browser) await browser.close();
  await new Promise((resolve) => server.close(resolve));
}
