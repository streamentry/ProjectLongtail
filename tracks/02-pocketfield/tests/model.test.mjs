import test from 'node:test';
import assert from 'node:assert/strict';
import { makeBackup, parseBackup, validateEntry, validateBackup, mergeEntries, filterEntries, csvCell, toCSV, MAX_IMPORT_BYTES, nextTimestamp, draftDiffers } from '../app/model.mjs';
import { STRINGS } from '../app/strings.mjs';

const time = '2026-12-12T08:00:00.000Z';
const entry = (values = {}) => ({ id: 'test-1', kind: 'note', title: 'Ghi chép ở cổng bắc', body: 'A useful observation', quantity: 0, unit: '', done: false, createdAt: time, updatedAt: time, ...values });

test('Unicode backup export and import round-trip without loss', () => {
  const backup = makeBackup([entry({ body: 'Nước sạch\n文字 🌿' })], 'vi', time);
  assert.deepEqual(parseBackup(JSON.stringify(backup)), backup);
});

test('every translated key exists in English and Vietnamese', () => {
  assert.deepEqual(Object.keys(STRINGS.en).sort(), Object.keys(STRINGS.vi).sort());
  for (const messages of Object.values(STRINGS)) for (const value of Object.values(messages)) assert.ok(value.length > 0);
});

test('imports reject wrong versions, duplicate IDs, unsafe IDs, invalid fields and dates', () => {
  const good = makeBackup([entry()], 'en', time);
  assert.throws(() => validateBackup({ ...good, version: 2 }));
  assert.throws(() => validateBackup({ ...good, entries: [entry(), entry()] }));
  for (const patch of [
    { id: 'a" onclick="evil' }, { kind: 'unknown' }, { done: 'false' }, { quantity: -1 },
    { quantity: 1.5 }, { quantity: 1000000 }, { title: ' ' }, { title: 'a'.repeat(121) },
    { body: 'a'.repeat(3001) }, { unit: 'a'.repeat(31) }, { createdAt: '2026-02-30T00:00:00.000Z' },
    { updatedAt: '2020-01-01T00:00:00.000Z' }, { updatedAt: 'bad' },
  ]) assert.throws(() => validateEntry(entry(patch)), JSON.stringify(patch));
});

test('entry limits and file size limits reject oversized imports', () => {
  assert.throws(() => makeBackup(Array.from({ length: 1001 }, (_, i) => entry({ id: `id-${i}` })), 'en', time));
  assert.throws(() => parseBackup('x'.repeat(MAX_IMPORT_BYTES + 1)));
  assert.throws(() => parseBackup('🌿'.repeat(MAX_IMPORT_BYTES / 4 + 1)));
  assert.throws(() => makeBackup(Array.from({ length: 700 }, (_, i) => entry({ id: `id-${i}`, body: 'x'.repeat(3000) })), 'en', time), /2 MB/);
});

test('unknown/prototype properties are stripped from imported objects', () => {
  const raw = JSON.parse(JSON.stringify(makeBackup([entry()], 'en', time)).replace('"kind":"note"', '"__proto__":{"polluted":true},"kind":"note","unsafe":"discard"'));
  const clean = validateBackup(raw);
  assert.equal(Object.hasOwn(clean.entries[0], '__proto__'), false);
  assert.equal(Object.hasOwn(clean.entries[0], 'unsafe'), false);
  assert.equal({}.polluted, undefined);
});

test('merge uses newer timestamps, preserves differing ties, and is idempotent', () => {
  const local = entry({ title: 'Local' });
  const tied = entry({ title: 'Incoming on tie' });
  const tiedResult = mergeEntries([local], [tied]);
  assert.equal(tiedResult.length, 2);
  assert.equal(tiedResult.find(value => value.id === local.id).title, 'Local');
  assert.ok(tiedResult.some(value => value.title === tied.title && value.id !== local.id));
  assert.deepEqual(mergeEntries(tiedResult, [tied]), tiedResult);
  const newer = entry({ title: 'Newer', updatedAt: '2026-12-12T09:00:00.000Z' });
  const merged = mergeEntries([local], [newer, entry({ id: 'new-id' })]);
  assert.equal(merged.length, 2);
  assert.equal(merged.find(value => value.id === local.id).title, 'Newer');
  assert.deepEqual(mergeEntries(merged, [newer]), merged);
  assert.deepEqual(mergeEntries(merged, [local]), merged);
});

test('edits advance future timestamps and survive merging back into the original device', () => {
  const future = entry({ updatedAt: '2099-01-01T00:00:00.000Z' });
  const changed = { ...future, title: 'Edited after import', updatedAt: nextTimestamp(future.updatedAt, Date.parse(time)) };
  assert.equal(changed.updatedAt, '2099-01-01T00:00:00.001Z');
  assert.equal(mergeEntries([future], [changed])[0].title, 'Edited after import');
  assert.equal(nextTimestamp(time, Date.parse(time)), '2026-12-12T08:00:00.001Z');
  assert.throws(() => nextTimestamp('9999-12-31T23:59:59.999Z'), /cannot advance/);
});

test('conflict-ID collisions preserve every payload without duplicate copies', () => {
  const local = entry({ title: 'Local' });
  const incoming = entry({ title: 'Conflicting incoming' });
  const derived = mergeEntries([local], [incoming]).find(value => value.id !== local.id);
  const unrelated = { ...derived, title: 'Unrelated entry occupying the same ID' };
  const merged = mergeEntries([local, unrelated], [incoming]);
  assert.equal(merged.length, 3);
  assert.deepEqual(new Set(merged.map(value => value.title)), new Set([local.title, incoming.title, unrelated.title]));
  assert.deepEqual(mergeEntries(merged, [incoming]), merged);
});

test('merge refuses excess entries without mutating input', () => {
  const local = Array.from({ length: 1000 }, (_, i) => entry({ id: `id-${i}` }));
  assert.throws(() => mergeEntries(local, [entry({ id: 'extra' })]));
  assert.equal(local.length, 1000);
});

test('search supports Vietnamese, full-width normalization, filters and deterministic order', () => {
  const entries = [entry(), entry({ id: 'b', kind: 'supply', title: 'ＷＡＴＥＲ', quantity: 5, unit: 'bottles' }), entry({ id: 'c', kind: 'supply', done: true })];
  assert.equal(filterEntries(entries, 'CỔNG', 'note').length, 1);
  assert.equal(filterEntries(entries, 'water', 'supply').length, 1);
  assert.equal(filterEntries(entries, '', 'open').length, 1);
  assert.deepEqual(filterEntries(entries, '', 'all').map(value => value.id), ['b', 'c', 'test-1']);
  assert.equal(entries[0].id, 'test-1');
});

test('CSV neutralizes formula prefixes including whitespace and control characters', () => {
  for (const payload of ['=1+1', '+cmd', '-1+2', '@SUM(1)', ' \t=evil()', '\tformula', '\rline', '\nline', '\uFEFF=1']) {
    assert.ok(csvCell(payload).startsWith('"\''), payload);
  }
  assert.equal(csvCell('He said "yes", twice'), '"He said ""yes"", twice"');
  assert.equal(csvCell('normal text'), '"normal text"');
  const csv = toCSV([entry({ title: '=HYPERLINK("bad")', body: 'Line 1\nLine 2' })]);
  assert.ok(csv.startsWith('\uFEFF"id","kind"'));
  assert.ok(csv.includes('"\'=HYPERLINK(""bad"")"'));
  assert.ok(csv.endsWith('\r\n'));
});

test('malformed JSON, missing settings and malformed exportedAt are rejected', () => {
  assert.throws(() => parseBackup('{'));
  assert.throws(() => validateBackup({ ...makeBackup([], 'en', time), settings: null }));
  assert.throws(() => validateBackup({ ...makeBackup([], 'en', time), exportedAt: 'yesterday' }));
});

test('an untouched composer holds no draft', () => {
  assert.equal(draftDiffers({ kind: 'note', title: '', body: '', quantity: '', unit: '' }), false);
  assert.equal(draftDiffers({ kind: 'note', title: '   ', body: '\n', quantity: '', unit: '' }), false);
  const supply = entry({ kind: 'supply', quantity: 12, unit: 'chai', done: true });
  assert.equal(draftDiffers({ kind: 'supply', title: supply.title, body: supply.body, quantity: '12', unit: 'chai' }, supply), false);
});

test('a started or changed composer holds a draft', () => {
  assert.equal(draftDiffers({ kind: 'note', title: 'Cổng bắc', body: '', quantity: '', unit: '' }), true);
  assert.equal(draftDiffers({ kind: 'note', title: '', body: 'half a thought', quantity: '', unit: '' }), true);
  assert.equal(draftDiffers({ kind: 'supply', title: '', body: '', quantity: '', unit: '' }), true);
  const original = entry({ kind: 'supply', quantity: 12, unit: 'chai' });
  const draft = { kind: 'supply', title: original.title, body: original.body, quantity: '12', unit: 'chai' };
  assert.equal(draftDiffers({ ...draft, quantity: '13' }, original), true);
  assert.equal(draftDiffers({ ...draft, unit: 'bộ' }, original), true);
  assert.equal(draftDiffers({ ...draft, title: `${original.title} x` }, original), true);
  assert.equal(draftDiffers({ ...draft, kind: 'note' }, original), true);
});

test('switching a supply entry to a note ignores the hidden supply fields', () => {
  const note = entry({ kind: 'note', quantity: 0, unit: '' });
  assert.equal(draftDiffers({ kind: 'note', title: note.title, body: note.body, quantity: '99', unit: 'bottles' }, note), false);
});
