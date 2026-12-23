import react from '@vitejs/plugin-react';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

/** Lets the published page load files from its own address only, so visitors are never exposed to third parties. */
const CONTENT_POLICY = [
  "default-src 'self'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "style-src 'self' 'unsafe-inline'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ');

const contentPolicy: Plugin = {
  name: 'content-policy',
  apply: 'build',
  transformIndexHtml: () => [
    {
      tag: 'meta',
      attrs: { 'http-equiv': 'Content-Security-Policy', content: CONTENT_POLICY },
      injectTo: 'head-prepend',
    },
  ],
};

const DESCRIPTION = 'A shelf of books that J has read. Take one down, or rearrange them.';

/** Chat apps need full addresses for a preview. The deploy provides the address of the site. */
const linkPreview: Plugin = {
  name: 'link-preview',
  transformIndexHtml: () => {
    const site = process.env.SITE_URL?.replace(/\/*$/, '/');
    const properties = {
      'og:type': 'website',
      'og:title': 'J’s Bookshelf',
      'og:description': DESCRIPTION,
      ...(site && {
        'og:url': site,
        'og:image': new URL('preview.jpg', site).href,
        'og:image:width': '1200',
        'og:image:height': '630',
        'og:image:alt': 'A wooden bookcase filled with books',
      }),
    };
    return [
      { tag: 'meta', attrs: { name: 'description', content: DESCRIPTION } },
      { tag: 'meta', attrs: { name: 'twitter:card', content: 'summary_large_image' } },
      ...Object.entries(properties).map(([property, content]) => ({
        tag: 'meta',
        attrs: { property, content },
      })),
    ];
  },
};

export default defineConfig({
  // Relative asset paths, so the site works under any GitHub Pages repo name.
  base: './',
  plugins: [react(), contentPolicy, linkPreview],
  test: {
    environment: 'jsdom',
    include: ['tests/unit/**/*.test.{ts,tsx}'],
  },
});
