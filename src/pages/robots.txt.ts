import type { APIRoute } from 'astro';
import { url } from '../blog';

export const GET: APIRoute = ({ site }) => new Response([
  'User-agent: *',
  'Allow: /',
  '',
  'Sitemap: ' + new URL(url('sitemap-index.xml'), site),
  ''
].join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
