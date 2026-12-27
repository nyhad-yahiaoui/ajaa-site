import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
export default defineConfig({
  site: process.env.URL || 'https://ajaa-autistes.com',
  trailingSlash: 'ignore',
  integrations: [sitemap({ i18n: { defaultLocale: 'fr', locales: { fr: 'fr', ar: 'ar', en: 'en' } } })],
  devToolbar: { enabled: false },
});
