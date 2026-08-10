// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://brezhanstrans.netlify.app',
  compressHTML: true,
  integrations: [sitemap({ filter: (page) => !page.includes('/uslugi/gradinarski-uslugi') })],
  server: {
    allowedHosts: [
      '5fd887da-0956-4bc0-9847-c0d2f4776b55.preview.emergentagent.com',
      '5fd887da-0956-4bc0-9847-c0d2f4776b55.cluster-5.preview.emergentcf.cloud',
    ],
  },
  build: {
    inlineStylesheets: 'auto',
  },
  vite: {
    build: {
      cssMinify: true,
    },
  },
});
