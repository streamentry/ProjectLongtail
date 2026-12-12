import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { dossierSchema, toolSchema, advisorySchema } from './utils/content-schema';

const loader = (name: string) => glob({
  base: `./src/content/${name}`, pattern: '**/*.{md,mdx}',
  generateId: ({ entry }) => {
    const id = entry.replace(/\.(md|mdx)$/, '');
    if (!/^[a-z0-9]+(?:[-/][a-z0-9]+)*$/.test(id)) throw new Error(`Content filename must be a lowercase descriptive slug: ${entry}`);
    return id;
  },
});
export const collections = {
  dossiers: defineCollection({ loader: loader('dossiers'), schema: dossierSchema }),
  tools: defineCollection({ loader: loader('tools'), schema: toolSchema }),
  advisories: defineCollection({ loader: loader('advisories'), schema: advisorySchema }),
};
