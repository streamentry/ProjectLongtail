import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const pages = ['', 'about/', 'methodology/', 'library/', 'dossiers/', 'tools/', 'advisories/', 'dossiers/cmt1a-ascorbic-acid-evidence-audit/', 'dossiers/wolfram-dantrolene-replication-audit/', 'tools/pocketfield-notes/', 'vi/so-tay-thuc-dia/', 'advisories/path-containment-reproduction/'];

for (const path of pages) {
  test(`${path || 'home'} is usable and accessible`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const response = await page.goto(path);
    expect(response.status()).toBe(200);
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('main')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    expect(results.violations.map((violation) => ({
      rule: violation.id,
      failures: violation.nodes.map((node) => ({ target: node.target, message: node.failureSummary })),
    }))).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test('navigation and machine catalog connect to real content', async ({ page, request, baseURL }) => {
  await page.goto('');
  await page.getByRole('link', { name: 'Offlabel', exact: true }).first().click();
  await expect(page).toHaveURL(/\/dossiers\/$/);
  const response = await request.get(new URL('api/index.json', baseURL).href);
  expect(response.ok()).toBe(true);
  const catalog = await response.json();
  expect(catalog.entries).toHaveLength(5);
  for (const entry of catalog.entries) {
    expect(entry.summary).toHaveLength(3);
    expect(entry.limitations.length).toBeGreaterThan(0);
  }
  await page.goto('tools/pocketfield-notes/');
  const app = page.locator('a[href$="/field/"]').first();
  await app.click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Fieldbook');
});

test('Vietnamese launch keeps existing notes and respects the next language choice offline', async ({ page, context }) => {
  await page.goto('field/');
  await expect(page.locator('#offline-label')).toHaveText('Offline ready', { timeout: 20000 });
  await page.locator('#entry-title').fill('Đèn pin');
  await page.locator('#save-entry').click();
  const before = await page.evaluate(() => JSON.stringify(localStorage));

  await page.goto('tools/pocketfield-notes/');
  await page.getByRole('link', { name: 'Tiếng Việt', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'vi');
  await page.getByRole('link', { name: 'Mở sổ tay', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sổ tay');
  await expect(page.getByRole('heading', { name: 'Đèn pin' })).toBeVisible();
  expect(await page.evaluate(() => JSON.stringify(localStorage))).toBe(before);

  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('#language')).toHaveValue('vi');
  await page.locator('#language').selectOption('en');
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Fieldbook');
  await expect(page.getByRole('heading', { name: 'Đèn pin' })).toBeVisible();
});

test('the site remains readable without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(new URL('dossiers/cmt1a-ascorbic-acid-evidence-audit/', baseURL).href);
  await expect(page.getByRole('table').first()).toBeVisible();
  await expect(page.getByText('Methodology and limitations', { exact: true }).first()).toBeVisible();
  await expect(page.locator('a[href="https://pubmed.ncbi.nlm.nih.gov/19818690/"]').first()).toBeVisible();
  await page.goto(new URL('tools/', baseURL).href);
  await page.getByRole('link', { name: 'Hướng dẫn tiếng Việt' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sổ tay thực địa ngoại tuyến');
  await page.locator('summary').filter({ hasText: 'khôi phục' }).click();
  await expect(page.getByText(/Kiểm tra lại dữ liệu/)).toBeVisible();
  await page.getByRole('link', { name: 'English guide' }).click();
  await expect(page).toHaveURL(/\/tools\/pocketfield-notes\/$/);
  await context.close();
});

test('missing pages show a useful 404', async ({ page }) => {
  const response = await page.goto('a-page-that-does-not-exist/');
  expect(response.status()).toBe(404);
  await expect(page.locator('h1')).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
});

test('catalog filters have useful results and a recoverable empty state', async ({ page }) => {
  await page.goto('library/');
  await expect(page.locator('.library-entry:visible')).toHaveCount(5);
  await page.locator('#library-track').selectOption('tools');
  await expect(page.locator('.library-entry:visible')).toHaveCount(1);
  await page.getByLabel('Search titles, topics, and descriptions').fill('no-such-result');
  await expect(page.locator('#no-results')).toBeVisible();
  await page.getByLabel('Search titles, topics, and descriptions').fill('');
  await page.locator('#library-track').selectOption('all');
  await expect(page.locator('.library-entry:visible')).toHaveCount(5);
});

test('citation text stays available when clipboard access fails', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async () => { throw new Error('Clipboard denied'); } }, configurable: true });
  });
  await page.goto('dossiers/cmt1a-ascorbic-acid-evidence-audit/');
  await page.getByText('BibTeX', { exact: true }).click();
  await page.getByRole('button', { name: 'Copy BibTeX' }).click();
  await expect(page.getByText('Select and copy the text above.')).toBeVisible();
  await expect(page.locator('#bibtex')).toContainText('@misc{longtail_cmt1a_ascorbic_acid_evidence_audit');
});
