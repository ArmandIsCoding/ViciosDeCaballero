import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

const base = (process.env.BASE_PATH || '/').replace(/\/*$/, '/');

export default defineConfig({
  site: process.env.SITE_URL || 'https://viciosdecaballero.com.ar',
  base,
  trailingSlash: 'always',
  redirects: {
    '/relojeria': base + 'vicios-de-caballero/',
    '/escritura': base + 'aficiones/',
    '/objetos': base + 'vicios-de-caballero/',
    '/el-buen-beber': base + 'historias/',
    '/meditaciones': base + 'reflexiones/',
  },
  integrations: [sitemap()],
});
