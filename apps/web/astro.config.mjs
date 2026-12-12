import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';

const site = process.env.SITE_URL || 'https://streamentry.github.io';
const siteUrl = new URL(site);
if (!/^https?:\/\/[^/?#]+\/?$/.test(site) || /[\\@\u0000-\u0020\u007f]/.test(site) || siteUrl.username || siteUrl.password || !['http:', 'https:'].includes(siteUrl.protocol) || siteUrl.pathname !== '/' || siteUrl.search || siteUrl.hash) {
  throw new Error('SITE_URL must be an HTTP(S) origin without a path; set the deployment path with BASE_PATH.');
}
const baseInput = process.env.BASE_PATH ?? '/ProjectLongtail';
if (!/^\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]*$/.test(baseInput)) {
  throw new Error('BASE_PATH must be / or a root-relative path of letters, digits, hyphens, and underscores without traversal.');
}
const base = `/${baseInput.replace(/^\/+|\/+$/g, '')}`;
const prefix = base === '/' ? '' : base;
const contentRoot = fileURLToPath(new URL('./src/content/', import.meta.url));
const modified = new Map();
for (const collection of ['dossiers', 'tools', 'advisories']) {
  for (const file of readdirSync(`${contentRoot}/${collection}`, { recursive: true })) {
    if (!/\.(md|mdx)$/.test(file)) continue;
    const { data } = matter(readFileSync(`${contentRoot}/${collection}/${file}`, 'utf8'));
    if (!data.draft && data.updated) modified.set(`${prefix}/${collection}/${file.replace(/\.(md|mdx)$/, '')}/`, new Date(data.updated).toISOString());
  }
}

export default defineConfig({
  site,
  base,
  output: 'static',
  trailingSlash: 'always',
  integrations: [
    mdx(),
    sitemap({
      filter: (url) => !/\/(404|api|og|field)(\/|\.)/.test(new URL(url).pathname) && !/\.(txt|json|png)$/.test(url),
      serialize(item) {
        const lastmod = modified.get(new URL(item.url).pathname);
        if (lastmod) item.lastmod = lastmod;
        return item;
      },
    }),
  ],
  markdown: { shikiConfig: { theme: 'github-dark', wrap: true } },
  vite: { build: { assetsInlineLimit: 0 } },
});
