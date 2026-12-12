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
const dossier = { ...common, condition: 'Research methods', evidenceLevel: 'Software methodology only' };
const dataset = { name: 'Example data', description: 'A small source dataset.', url: '/data/example.json', format: 'JSON' };

test('all publication types accept a complete, honest record', () => {
  const value = dossierSchema.parse(dossier);
  assert.equal(value.license, 'CC-BY-4.0');
  assert.equal(value.draft, false);
  assert.equal(value.updated.toISOString(), '2026-12-12T00:00:00.000Z');
  assert.ok(toolSchema.safeParse({ ...common, version: '0.1.0', languages: ['en', 'vi'], offline: true }).success);
  assert.ok(advisorySchema.safeParse({ ...common, affected: 'Synthetic fixture', severity: 'informational' }).success);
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
  const record = { ...common, affected: 'Synthetic fixture', severity: 'informational', status: 'reproduced' };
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
  assert.equal(advisorySchema.safeParse({ ...common, affected: 'Fixture', severity: 'informational', cve: 'CVE-2026-XXXX' }).success, false);
});

test('LLM compilation strips MDX executable syntax while preserving ordinary content', () => {
  const body = 'import Secret from "./private.js";\n\n# Useful heading\n\n<Secret token="sensitive-attribute">Readable prose.</Secret>\n\n{process.env.SECRET}\n\n<script>alert("bad")</script>\n\n```js\nconst example = 1;\n```\n';
  const result = cleanMarkdown(body);
  assert.ok(result.includes('Useful heading') && result.includes('Readable prose.'));
  assert.ok(result.includes('const example = 1;'));
  for (const token of ['private.js', 'sensitive-attribute', 'process.env', '<script>', 'alert("bad")']) assert.ok(!result.includes(token), token);
});
