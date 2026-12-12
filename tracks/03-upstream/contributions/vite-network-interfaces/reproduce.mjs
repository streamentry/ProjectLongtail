import os from 'node:os';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// Runs only against a local, built checkout. No external service is contacted.
// --simulate makes the same OS error reproducible on unrestricted machines.
const checkout = process.argv[2];
if (!checkout) throw new Error('Usage: node reproduce.mjs /path/to/vite-checkout [--simulate]');
const simulate = process.argv.includes('--simulate');
const original = os.networkInterfaces;
let enumerationUnavailable = simulate;
if (!simulate) {
  try {
    original();
  } catch {
    enumerationUnavailable = true;
  }
}
if (simulate) {
  os.networkInterfaces = () => {
    throw Object.assign(new Error('uv_interface_addresses unavailable (simulated)'), {
      code: 'ERR_SYSTEM_ERROR', info: { syscall: 'uv_interface_addresses' },
    });
  };
}
const root = await mkdtemp(join(os.tmpdir(), 'longtail-vite-'));
// Baseline Vite throws from a listening event before listen() can settle.
// A synchronous exit hook also cleans up when that uncaught error terminates it.
process.once('exit', () => rmSync(root, { recursive: true, force: true }));
await writeFile(join(root, 'index.html'), '<!doctype html><title>Local Vite check</title><p>harmless local fixture</p>');
let server;
try {
  const { createServer } = await import(pathToFileURL(resolve(checkout, 'packages/vite/dist/node/index.js')).href);
  server = await createServer({
    root, configFile: false, publicDir: false, logLevel: 'silent',
    server: { host: '0.0.0.0', port: 0, watch: null },
  });
  await server.listen();
  const address = server.httpServer.address();
  const response = await fetch(`http://127.0.0.1:${address.port}/`);
  assert.equal(response.status, 200);
  assert.match(await response.text(), /harmless local fixture/);
  if (enumerationUnavailable) {
    assert.deepEqual(server.resolvedUrls.network, []);
    assert.ok(server.resolvedUrls.local.some((url) => url.startsWith('http://localhost:')));
  }
  console.log(JSON.stringify({ status: 'pass', simulate, enumerationUnavailable, httpStatus: response.status, localUrlPresent: server.resolvedUrls.local.length > 0, networkUrlCount: server.resolvedUrls.network.length }, null, 2));
} catch (error) {
  console.log(JSON.stringify({ status: 'fail', simulate, code: error.code, syscall: error.info?.syscall, message: error.message }, null, 2));
  process.exitCode = 1;
} finally {
  await server?.close();
  await rm(root, { recursive: true, force: true });
  os.networkInterfaces = original;
}
