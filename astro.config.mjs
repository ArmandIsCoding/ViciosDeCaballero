import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: process.env.SITE_URL || 'https://armandiscoding.github.io',
  base: process.env.BASE_PATH || '/ViciosDeCaballero/',
  trailingSlash: 'always',
  integrations: [sitemap()],
});
