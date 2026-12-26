import test from 'node:test';
import assert from 'node:assert/strict';
import { pageMetadataProblems } from '../../scripts/page-metadata.mjs';

const page = (name, overrides = {}) => ({
  name, title: `Title of ${name}`, description: `Description of ${name}`,
  canonical: `https://example.org/${name}/`, noindex: false, ...overrides,
});
const problems = (pages, sitemap = pages.filter((p) => !p.noindex).map((p) => p.canonical)) =>
  pageMetadataProblems(pages, new Set(sitemap));

test('distinct indexable pages that match the sitemap have no problems', () => {
  assert.deepEqual(problems([page('a'), page('b'), page('404', { noindex: true })]), []);
});

for (const field of ['title', 'description']) {
  test(`two indexable pages cannot share a ${field}, ignoring case and spacing`, () => {
    const found = problems([page('a', { [field]: 'Same words' }), page('b', { [field]: ' same  Words ' })]);
    assert.deepEqual(found, [`b: same ${field} as a`]);
  });
}

test('two indexable pages cannot share an identical canonical', () => {
  const canonical = 'https://example.org/a/';
  assert.match(problems([page('a'), page('b', { canonical })]).join('\n'), /b: same canonical as a/);
});

test('a noindex page may repeat a title but may not be listed in the sitemap', () => {
  const pages = [page('a'), page('draft', { title: 'Title of a', noindex: true })];
  assert.deepEqual(problems(pages), []);
  assert.match(problems(pages, pages.map((p) => p.canonical)).join('\n'), /draft: noindex page listed in the sitemap/);
});

test('an indexable page missing from the sitemap and a sitemap URL without a page both fail', () => {
  assert.match(problems([page('a')], []).join('\n'), /a: indexable page missing from the sitemap/);
  assert.match(problems([page('a')], ['https://example.org/a/', 'https://example.org/gone/']).join('\n'), /sitemap lists https:\/\/example\.org\/gone\/, which is not the canonical URL of a checked page/);
});
