// Optional browser integration check. Uses the monorepo's Playwright dev dependency.
// CHROMIUM_PATH=/usr/bin/chromium node tracks/02-pocketfield/tests/browser-smoke.mjs
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { chromium, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const expectUI = expect.configure({ timeout: 10000 });
const root = fileURLToPath(new URL('../app/', import.meta.url));
const base = '/nested/project/field/';
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png' };
const server = createServer(async (request, response) => {
  const pathname = new URL(request.url, 'http://localhost').pathname;
  if (!pathname.startsWith(base)) { response.writeHead(404).end(); return; }
  const relative = pathname.slice(base.length) || 'index.html';
  const file = path.resolve(root, relative);
  const within = path.relative(root, file);
  if (within.startsWith(`..${path.sep}`) || within === '..' || path.isAbsolute(within)) { response.writeHead(404).end(); return; }
  try {
    const body = await readFile(file);
    response.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }).end(body);
  } catch { response.writeHead(404).end(); }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const url = `http://127.0.0.1:${server.address().port}${base}`;
let browser;
const budget = setTimeout(() => {
  console.error('PocketField browser smoke exceeded its 120 second budget.');
  process.exitCode = 1;
  void browser?.close();
  server.close();
}, 120000);
async function accessibility(page, label) {
  const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  assert.deepEqual(result.violations.map(violation => ({ id: violation.id, nodes: violation.nodes.map(node => ({ target: node.target, summary: node.failureSummary })) })), [], `Accessibility violations: ${label}`);
}
try {
  browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), args: ['--no-sandbox'] });
  const context = await browser.newContext({ acceptDownloads: true, viewport: { width: 1280, height: 900 } });
  context.setDefaultTimeout(10000);
  context.setDefaultNavigationTimeout(15000);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(url);
  await page.getByText('Ready to use offline', { exact: true }).waitFor();
  await accessibility(page, 'English empty state');
  await page.getByLabel('Title', { exact: true }).fill('North gate note');
  await page.getByLabel('Details', { exact: false }).fill('<img src=x onerror="window.xss=true"> Ghi chép an toàn');
  await page.getByRole('button', { name: 'Save entry' }).click();
  await page.getByRole('heading', { name: 'North gate note' }).waitFor();
  assert.equal(await page.evaluate(() => window.xss), undefined);
  await page.getByRole('radio', { name: 'Supply item' }).check();
  await page.getByLabel('Title', { exact: true }).fill('=HYPERLINK("bad")');
  await page.getByLabel('Quantity', { exact: true }).fill('12');
  await page.getByLabel('Unit', { exact: true }).fill('bottles');
  await page.getByRole('button', { name: 'Save entry' }).click();
  await page.getByRole('checkbox', { name: 'Mark collected:' }).click();
  await expectUI(page.getByRole('checkbox')).toBeChecked();
  await page.locator('#filter').selectOption('open');
  await expectUI(page.locator('.entry-card')).toHaveCount(0);
  await page.locator('#filter').selectOption('all');
  await page.getByRole('button', { name: 'Edit: North gate note', exact: true }).click();
  await page.getByLabel('Title', { exact: true }).fill('North gate updated');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expectUI(page.getByRole('heading', { name: 'North gate updated', exact: true })).toBeVisible();
  await page.reload();
  await page.getByRole('heading', { name: 'North gate updated' }).waitFor();
  await expectUI(page.getByRole('checkbox')).toBeChecked();
  await page.locator('#search').fill('updated');
  await expectUI(page.locator('.entry-card')).toHaveCount(1);
  await page.locator('#search').fill('');
  const jsonDownload = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Back up JSON', exact: true }).click();
  const json = await readFile(await (await jsonDownload).path(), 'utf8');
  assert.equal(JSON.parse(json).entries.length, 2);
  const csvDownload = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export CSV', exact: true }).click();
  const csv = await readFile(await (await csvDownload).path(), 'utf8');
  assert.ok(csv.includes('"\'=HYPERLINK(""bad"")"'));
  await page.getByRole('button', { name: 'Delete: North gate updated', exact: true }).click();
  await accessibility(page, 'Delete confirmation');
  await page.getByRole('button', { name: 'Cancel', exact: true }).click();
  await expectUI(page.locator('#confirm-dialog')).not.toBeVisible();
  await expectUI(page.locator('.entry-card')).toHaveCount(2);
  await page.getByRole('button', { name: 'Delete: North gate updated', exact: true }).click();
  await page.getByRole('button', { name: 'Delete entry', exact: true }).click();
  // The native dialog's close event commits the deletion in a later task.
  // Retry the observable outcome instead of sampling the DOM immediately.
  await expectUI(page.locator('.entry-card')).toHaveCount(1);
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expectUI(page.locator('.entry-card')).toHaveCount(2);
  await page.locator('#import-file').setInputFiles({ name: 'bad.json', mimeType: 'application/json', buffer: Buffer.from('{') });
  await page.getByText(/not a valid PocketField backup/).waitFor();
  await page.locator('#import-file').setInputFiles({ name: 'backup.json', mimeType: 'application/json', buffer: Buffer.from(json) });
  await page.getByRole('button', { name: 'Merge entries', exact: true }).click();
  await expectUI(page.getByText('Backup merged.', { exact: true })).toBeVisible();
  await expectUI(page.locator('.entry-card')).toHaveCount(2);
  await page.locator('#language').selectOption('vi');
  await page.getByRole('heading', { name: 'Sổ tay của bạn' }).waitFor();
  await page.reload();
  await expectUI(page.locator('html')).toHaveAttribute('lang', 'vi');
  await context.setOffline(true);
  await page.reload();
  await page.getByRole('heading', { name: 'North gate updated' }).waitFor();
  await page.getByLabel('Tiêu đề', { exact: true }).fill('Ghi chép ngoại tuyến');
  await page.getByRole('button', { name: 'Lưu mục', exact: true }).click();
  await expectUI(page.getByRole('heading', { name: 'Ghi chép ngoại tuyến', exact: true })).toBeVisible();
  await page.reload();
  await page.getByRole('heading', { name: 'Ghi chép ngoại tuyến' }).waitFor();
  await page.setViewportSize({ width: 375, height: 812 });
  await expectUI.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await accessibility(page, 'Vietnamese mobile with saved entries');
  await context.setOffline(false);
  const second = await context.newPage();
  await second.goto(url);
  await second.getByLabel('Tiêu đề', { exact: true }).fill('Second tab entry');
  await second.getByRole('button', { name: 'Lưu mục', exact: true }).click();
  await page.getByText(/Sổ tay đã thay đổi ở thẻ khác/).waitFor();
  await expectUI(page.locator('#save-entry')).toBeDisabled();
  await page.reload();
  await page.getByRole('heading', { name: 'Second tab entry' }).waitFor();
  assert.deepEqual(errors, []);
  await context.close();

  const broken = await browser.newContext();
  broken.setDefaultTimeout(10000);
  const brokenPage = await broken.newPage();
  await brokenPage.goto(url);
  await brokenPage.evaluate(() => localStorage.setItem('longtail.pocketfield.v1', 'invalid-json'));
  await brokenPage.reload();
  await brokenPage.getByText(/Saved data could not be read/).waitFor();
  assert.equal(await brokenPage.evaluate(() => localStorage.getItem('longtail.pocketfield.v1')), 'invalid-json');
  await expectUI(brokenPage.locator('#save-entry')).toBeDisabled();
  await broken.close();

  const quota = await browser.newContext();
  quota.setDefaultTimeout(10000);
  await quota.addInitScript(() => { Storage.prototype.setItem = () => { throw new DOMException('Quota exceeded', 'QuotaExceededError'); }; });
  const quotaPage = await quota.newPage();
  await quotaPage.goto(url);
  await quotaPage.getByLabel('Title', { exact: true }).fill('Memory-only note');
  await quotaPage.getByRole('button', { name: 'Save entry', exact: true }).click();
  await quotaPage.getByText('Memory only — export a backup', { exact: true }).waitFor();
  await quotaPage.getByRole('heading', { name: 'Memory-only note' }).waitFor();
  assert.equal(await quotaPage.evaluate(() => localStorage.getItem('longtail.pocketfield.v1')), null);
  await quota.close();
  console.log('PocketField browser smoke passed: nested base, CRUD, edit, search/filter, JSON merge, CSV safety, Vietnamese, persistence, offline reload/write, mobile, WCAG axe checks, multi-tab, corrupt data, quota fallback.');
} finally {
  clearTimeout(budget);
  if (browser) await browser.close();
  await new Promise(resolve => server.close(resolve));
}
