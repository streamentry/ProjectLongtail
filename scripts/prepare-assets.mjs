import { cp, mkdir, rm, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const destination = join(root, 'apps/web/public');
await mkdir(destination, { recursive: true });
for (const name of ['field', 'data']) {
  await rm(join(destination, name), { recursive: true, force: true });
}
await cp(join(root, 'tracks/02-pocketfield/app'), join(destination, 'field'), { recursive: true });
// Publish curated datasets only, never Python source, output reports, or caches.
await mkdir(join(destination, 'data'), { recursive: true });
async function copyData(source, target) {
  await mkdir(target, { recursive: true });
  for (const entry of await readdir(source, { withFileTypes: true })) {
    if (entry.isSymbolicLink() || entry.name.startsWith('.')) continue;
    if (entry.isDirectory()) await copyData(join(source, entry.name), join(target, entry.name));
    else if (/\.(json|jsonl|csv|md|txt)$/.test(entry.name)) {
      await cp(join(source, entry.name), join(target, entry.name));
    }
  }
}
await copyData(join(root, 'data'), join(destination, 'data'));
console.log('Prepared PocketField and versioned public datasets.');
