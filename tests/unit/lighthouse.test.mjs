import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { auditPageWithRetry } from '../../scripts/lighthouse-reports.mjs';

function report(label, overrides = {}, runtimeError) {
  const scores = { performance: 1, accessibility: 1, 'best-practices': 1, seo: 1, ...overrides };
  const lhr = {
    categories: Object.fromEntries(Object.entries(scores).map(([key, score]) => [key, { score }])),
    ...(runtimeError ? { runtimeError } : {}),
  };
  return { lhr, report: [`<html><body>${label}</body></html>`, JSON.stringify({ label, ...lhr })] };
}

async function fixture(t, results) {
  const reportDir = await mkdtemp(join(tmpdir(), 'longtail-lighthouse-'));
  t.after(() => rm(reportDir, { recursive: true, force: true }));
  let calls = 0;
  const logs = [];
  return {
    reportDir,
    get calls() { return calls; },
    logs,
    read: (name) => readFile(join(reportDir, name), 'utf8'),
    run: () => auditPageWithRetry({
      name: 'example', reportDir, log: (...message) => logs.push(message),
      runAudit: async () => {
        const result = results[calls++];
        if (result instanceof Error) throw result;
        return result;
      },
    }),
  };
}

test('a performance retry retains both full reports and scores, with latest-report aliases', async (t) => {
  const first = report('first attempt', { performance: 0.94 });
  const second = report('second attempt', { performance: 0.98 });
  const run = await fixture(t, [first, second]);
  const result = await run.run();

  assert.equal(run.calls, 2);
  assert.equal(result.scores.performance, 0.98);
  for (const [index, expected] of [first, second].entries()) {
    assert.equal(await run.read(`example-attempt-${index + 1}.html`), expected.report[0]);
    assert.equal(await run.read(`example-attempt-${index + 1}.json`), expected.report[1]);
  }
  assert.equal(await run.read('example.html'), second.report[0]);
  assert.equal(await run.read('example.json'), second.report[1]);
  const ledger = JSON.parse(await run.read('example-attempts.json'));
  assert.deepEqual(ledger.attempts, result.attempts);
  assert.deepEqual(ledger.attempts.map(({ scores }) => scores.performance), [0.94, 0.98]);
  assert.deepEqual(ledger.thresholds, { performance: 0.95, accessibility: 1, 'best-practices': 1, seo: 1 });
  assert.equal(ledger.maxAttempts, 2);
  for (const attempt of ledger.attempts) {
    assert.equal(JSON.parse(await run.read(attempt.reports.json)).categories.performance.score, attempt.scores.performance);
  }
  assert.match(run.logs.flat().join(' '), /performance below 95; retrying once/);
  assert.doesNotMatch(run.logs.flat().join(' '), /jitter/i);
});

test('the unchanged 95 performance threshold passes without a retry', async (t) => {
  const run = await fixture(t, [report('passing boundary', { performance: 0.95 })]);
  assert.equal((await run.run()).scores.performance, 0.95);
  assert.equal(run.calls, 1);
  assert.ok(!(await readdir(run.reportDir)).some((name) => name.includes('attempt-2')));
});

for (const category of ['accessibility', 'best-practices', 'seo']) {
  test(`${category} failure cannot be retried away when performance also fails`, async (t) => {
    const first = report('failed quality gate', { performance: 0.94, [category]: 0.99 });
    const run = await fixture(t, [first, report('would pass if retried')]);
    await assert.rejects(run.run(), new RegExp(`${category} below 100`));
    assert.equal(run.calls, 1);
    assert.equal(await run.read('example-attempt-1.html'), first.report[0]);
    assert.equal(await run.read('example-attempt-1.json'), first.report[1]);
    const ledger = JSON.parse(await run.read('example-attempts.json'));
    assert.equal(ledger.attempts.length, 1);
    assert.equal(ledger.attempts[0].scores[category], 0.99);
    assert.ok(!(await readdir(run.reportDir)).some((name) => name.includes('attempt-2')));
  });
}

test('two failed performance attempts still fail and preserve both reports', async (t) => {
  const first = report('first performance failure', { performance: 0.93 });
  const second = report('second performance failure', { performance: 0.94 });
  const run = await fixture(t, [first, second, report('must never run')]);
  await assert.rejects(run.run(), /performance below 95/);
  assert.equal(run.calls, 2);
  for (const [index, expected] of [first, second].entries()) {
    assert.equal(await run.read(`example-attempt-${index + 1}.html`), expected.report[0]);
    assert.equal(await run.read(`example-attempt-${index + 1}.json`), expected.report[1]);
  }
  const ledger = JSON.parse(await run.read('example-attempts.json'));
  assert.deepEqual(ledger.attempts.map(({ scores }) => scores.performance), [0.93, 0.94]);
});

test('a returned Lighthouse runtime error preserves its reports and fails immediately', async (t) => {
  const runtimeError = { code: 'NO_FCP', message: 'The page did not paint any content.' };
  const failed = report('runtime error', {}, runtimeError);
  const run = await fixture(t, [failed, report('must never run')]);
  await assert.rejects(run.run(), /Lighthouse did not complete/);
  assert.equal(run.calls, 1);
  assert.equal(await run.read('example-attempt-1.html'), failed.report[0]);
  assert.equal(await run.read('example-attempt-1.json'), failed.report[1]);
  assert.deepEqual(JSON.parse(await run.read('example-attempts.json')).attempts[0].runtimeError, runtimeError);
});

test('an audit that throws records the failure without inventing report files or retrying', async (t) => {
  const run = await fixture(t, [new Error('Browser disconnected'), report('must never run')]);
  await assert.rejects(run.run(), /Browser disconnected/);
  assert.equal(run.calls, 1);
  assert.deepEqual(JSON.parse(await run.read('example-attempts.json')).attempts, [
    { attempt: 1, error: 'Browser disconnected' },
  ]);
  assert.deepEqual(await readdir(run.reportDir), ['example-attempts.json']);
});
