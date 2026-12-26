import test from 'node:test';
import assert from 'node:assert/strict';
import { dossierSchema, toolSchema, advisorySchema } from '../../apps/web/src/utils/content-schema.ts';
import { cleanMarkdown } from '../../apps/web/src/utils/markdown.ts';

const common = {
  title: 'A reproducible research record',
  description: 'A complete description with enough context to understand the research record.',
  published: '2026-12-12', updated: '2026-12-12', authors: [{ name: 'Project Longtail' }],
  summary: ['A concrete problem with an explicit boundary.', 'A reproducible method and its source record.', 'A result with uncertainty and limitations.'],
  status: 'research-draft', tags: ['provenance'],
  citations: [{ id: 'primary', title: 'Primary record', url: 'https://example.org/paper', accessed: '2026-12-12' }],
  limitations: ['This example is a software test and not research evidence.'],
};
const dossier = { ...common, description: 'Research evidence, not medical advice: a complete description of the record.', condition: 'Research methods', evidenceLevel: 'Software methodology only' };
const dataset = { name: 'Example data', description: 'A small source dataset.', url: '/data/example.json', format: 'JSON' };

test('all publication types accept a complete, honest record', () => {
  const value = dossierSchema.parse(dossier);
  assert.equal(value.license, 'CC-BY-4.0');
  assert.equal(value.draft, false);
  assert.equal(value.updated.toISOString(), '2026-12-12T00:00:00.000Z');
  assert.ok(toolSchema.safeParse({ ...common, version: '0.1.0', languages: ['en', 'vi'], offline: true }).success);
  assert.ok(advisorySchema.safeParse({ ...common, affected: 'Synthetic fixture', severity: 'informational', subject: 'owned-fixture' }).success);
});

test('a dossier description must say it is not medical advice, even in a draft', () => {
  for (const draft of [false, true]) {
    const result = dossierSchema.safeParse({ ...dossier, description: common.description, draft });
    assert.equal(result.success, false);
    assert.match(result.error.issues[0].message, /not medical advice/);
  }
  assert.ok(toolSchema.safeParse({ ...common, version: '0.1.0', languages: ['en'], offline: true }).success);
});

test('impossible dates and reversed publication chronology fail', () => {
  for (const updated of ['2026-02-30', '2025-12-12', 'not-a-date']) {
    assert.equal(dossierSchema.safeParse({ ...dossier, updated }).success, false);
  }
});

test('citations cannot silently collide and summaries have exactly three statements', () => {
  assert.equal(dossierSchema.safeParse({ ...dossier, citations: [...common.citations, ...common.citations] }).success, false);
  assert.equal(dossierSchema.safeParse({ ...dossier, summary: common.summary.slice(0, 2) }).success, false);
  assert.equal(dossierSchema.safeParse({ ...dossier, citations: [] }).success, false);
});

test('externally reviewed status requires a dated, linked review artifact', () => {
  const record = { ...dossier, status: 'externally-reviewed' };
  assert.equal(dossierSchema.safeParse(record).success, false);
  const review = { reviewer: 'Example reviewer', reviewedAt: '2026-12-12', artifactUrl: 'https://example.org/review', scope: 'Checked the extraction against source data.' };
  assert.ok(dossierSchema.safeParse({ ...record, review }).success);
  assert.equal(dossierSchema.safeParse({ ...record, review: { ...review, reviewedAt: '2026-12-13' } }).success, false);
});

test('reproduced status requires an actual reproduction specification', () => {
  const record = { ...common, affected: 'Synthetic fixture', severity: 'informational', subject: 'owned-fixture', status: 'reproduced' };
  assert.equal(advisorySchema.safeParse(record).success, false);
  assert.ok(advisorySchema.safeParse({ ...record, reproduction: { command: 'python3 reproduce.py', expected: 'Unsafe input is rejected by the fixed code.' } }).success);
});

test('dangerous schemes and ambiguous local paths fail the publishing boundary', () => {
  for (const url of ['javascript:alert(1)', 'data:text/html,bad', '//evil.example/a', '/\\evil.example/a', '/data/../secret.json', '/data/%2e%2e/secret.json', 'https://', '/data/\u0000.json']) {
    assert.equal(dossierSchema.safeParse({ ...dossier, datasets: [{ ...dataset, url }] }).success, false, url);
  }
  for (const url of ['/data/example.json', 'https://example.org/data.json']) {
    assert.ok(dossierSchema.safeParse({ ...dossier, datasets: [{ ...dataset, url }] }).success, url);
  }
});

test('unknown fields, fabricated CVE shapes, and invalid checksums fail', () => {
  assert.equal(dossierSchema.safeParse({ ...dossier, externalReviewPassed: true }).success, false);
  assert.equal(dossierSchema.safeParse({ ...dossier, datasets: [{ ...dataset, sha256: 'not-a-hash' }] }).success, false);
  assert.equal(advisorySchema.safeParse({ ...common, affected: 'Fixture', severity: 'informational', subject: 'owned-fixture', cve: 'CVE-2026-XXXX' }).success, false);
});

test('an advisory about another project needs a merged patch and a coordinated-disclosure record', () => {
  const advisory = { ...common, affected: 'Example package 1.2.3', severity: 'low' };
  const disclosure = { coordinatedOn: '2026-12-10', recordUrl: 'https://example.org/security/advisories/1' };
  const complete = { ...advisory, subject: 'third-party', patchUrl: 'https://example.org/pull/1', disclosure };
  assert.ok(advisorySchema.safeParse(complete).success);
  // No default: forgetting to say whose code is affected must not publish.
  assert.equal(advisorySchema.safeParse(advisory).success, false);
  assert.equal(advisorySchema.safeParse({ ...advisory, subject: 'unknown' }).success, false);
  assert.equal(advisorySchema.safeParse({ ...advisory, subject: 'third-party' }).success, false);
  assert.equal(advisorySchema.safeParse({ ...complete, patchUrl: undefined }).success, false);
  assert.equal(advisorySchema.safeParse({ ...complete, disclosure: undefined }).success, false);
  // A draft is still public Git history, so draft: true is no exemption.
  assert.equal(advisorySchema.safeParse({ ...advisory, subject: 'third-party', draft: true }).success, false);
  assert.ok(advisorySchema.safeParse({ ...complete, draft: true }).success);
  // Disclosure cannot be dated after the page that relies on it.
  assert.equal(advisorySchema.safeParse({ ...complete, disclosure: { ...disclosure, coordinatedOn: '2026-12-13' } }).success, false);
  assert.equal(advisorySchema.safeParse({ ...complete, disclosure: { ...disclosure, recordUrl: 'javascript:alert(1)' } }).success, false);
  assert.equal(advisorySchema.safeParse({ ...complete, disclosure: { ...disclosure, approved: true } }).success, false);
  const message = advisorySchema.safeParse({ ...advisory, subject: 'third-party' }).error.issues.map((issue) => issue.message).join(' ');
  assert.match(message, /coordinated disclosure/i);
});

test('the published advisories declare whose code they describe', async () => {
  const { readdir, readFile } = await import('node:fs/promises');
  const directory = new URL('../../apps/web/src/content/advisories/', import.meta.url);
  const names = (await readdir(directory)).filter((name) => /\.mdx?$/.test(name));
  assert.ok(names.length > 0);
  for (const name of names) {
    const text = await readFile(new URL(name, directory), 'utf8');
    assert.match(text.split(/^---$/m)[1], /^subject: (owned-fixture|third-party)$/m, name);
  }
});

test('LLM compilation strips MDX executable syntax while preserving ordinary content', () => {
  const body = 'import Secret from "./private.js";\n\n# Useful heading\n\n<Secret token="sensitive-attribute">Readable prose.</Secret>\n\n{process.env.SECRET}\n\n<script>alert("bad")</script>\n\n```js\nconst example = 1;\n```\n';
  const result = cleanMarkdown(body);
  assert.ok(result.includes('Useful heading') && result.includes('Readable prose.'));
  assert.ok(result.includes('const example = 1;'));
  for (const token of ['private.js', 'sensitive-attribute', 'process.env', '<script>', 'alert("bad")']) assert.ok(!result.includes(token), token);
});
