import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const thresholds = { performance: 0.95, accessibility: 1, 'best-practices': 1, seo: 1 };
const maxAttempts = 2;

export async function auditPageWithRetry({ name, reportDir, runAudit, log = console.log }) {
  const attempts = [];
  const saveAttempts = () => writeFile(join(reportDir, `${name}-attempts.json`), JSON.stringify({
    page: name, thresholds, maxAttempts, attempts,
  }, null, 2));

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    let result;
    try {
      result = await runAudit();
      assert.ok(result?.lhr, `${name}: Lighthouse did not return a report`);
    } catch (error) {
      attempts.push({ attempt, error: error.message });
      await saveAttempts();
      throw error;
    }

    const scores = Object.fromEntries(Object.entries(result.lhr.categories ?? {}).map(([key, value]) => [key, value.score]));
    const reports = { html: `${name}-attempt-${attempt}.html`, json: `${name}-attempt-${attempt}.json` };
    // Preserve the complete evidence before any quality assertion can stop the run.
    await writeFile(join(reportDir, reports.html), result.report[0]);
    await writeFile(join(reportDir, reports.json), result.report[1]);
    attempts.push({ attempt, scores, reports, ...(result.lhr.runtimeError ? { runtimeError: result.lhr.runtimeError } : {}) });
    await saveAttempts();
    // Keep the existing report names as aliases for the latest completed attempt.
    await writeFile(join(reportDir, `${name}.html`), result.report[0]);
    await writeFile(join(reportDir, `${name}.json`), result.report[1]);
    log(`${name} attempt ${attempt}`, scores);

    assert.ok(!result.lhr.runtimeError, `${name}: Lighthouse did not complete`);
    for (const category of ['accessibility', 'best-practices', 'seo']) {
      assert.equal(scores[category], thresholds[category], `${name}: ${category} below 100`);
    }
    if (scores.performance >= thresholds.performance) return { scores, attempts };
    assert.ok(attempt < maxAttempts, `${name}: performance below 95`);
    log(`${name}: performance below 95; retrying once. Both attempts will be retained.`);
  }
}
