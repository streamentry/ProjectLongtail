// Installed copies keep serving the cached shell until the cache name changes.
// A shell change without a version bump therefore ships to nobody. This test
// fails on any shell edit; bump CACHE in service-worker.js, then paste the
// digest it prints below.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';

const app = new URL('../app/', import.meta.url);
const EXPECTED_SHELL_DIGEST = 'e150a16af682aac6';

test('the cached shell has not changed without a cache version bump', async () => {
  const worker = await readFile(new URL('service-worker.js', app), 'utf8');
  const list = worker.match(/const SHELL = \[(.*?)\];/s);
  assert.ok(list, 'SHELL list not found in service-worker.js');
  const files = [...list[1].matchAll(/'\.\/([^']+)'/g)].map(match => match[1]);
  assert.ok(files.length >= 8, 'SHELL list looks truncated');
  const digest = createHash('sha256');
  for (const file of files.sort()) digest.update(file).update(await readFile(new URL(file, app)));
  assert.equal(digest.digest('hex').slice(0, 16), EXPECTED_SHELL_DIGEST,
    'Shell files changed. Increment CACHE in service-worker.js and update EXPECTED_SHELL_DIGEST to the actual value above.');
});
