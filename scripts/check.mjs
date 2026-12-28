import { readdirSync, readFileSync, statSync } from 'node:fs';
import assert from 'node:assert/strict';

const origin = new URL(process.env.SITE_URL || 'https://viciosdecaballero.com.ar').origin;
const base = (process.env.BASE_PATH || '/').replace(/\/*$/, '/');
const files = readdirSync('dist', { recursive: true })
  .filter(file => file.endsWith('.html'))
  .map(file => file.replaceAll('\\', '/'));
assert(files.includes('index.html'), 'Falta la portada');

function localFile(url, from) {
  const message = `${from} → ${url.href}`;
  assert(url.origin === origin && url.pathname.startsWith(base), message);
  const path = decodeURIComponent(url.pathname.slice(base.length)) +
    (url.pathname.endsWith('/') ? 'index.html' : '');
  assert(statSync('dist/' + path, { throwIfNoEntry: false })?.isFile(), message);
  return path;
}

for (const file of files) {
  const page = new URL(base + file.replace(/index\.html$/, ''), origin);
  const html = readFileSync('dist/' + file, 'utf8');
  let headings = 0;
  const canonical = [];
  const ogImages = [];
  // El índice de búsqueda incluye Markdown y HTML dentro de atributos.
  for (const [tag, name] of html.matchAll(/<([a-z][\w-]*)\b(?:[^"'>]|"[^"]*"|'[^']*')*>/gi)) {
    const attrs = {};
    for (const [, key, , value] of tag.matchAll(/\s([\w:-]+)=(["'])(.*?)\2/gs)) {
      attrs[key] = value;
    }
    if (name === 'h1') headings++;
    if (name === 'img') assert(attrs.alt?.trim() && attrs.src, `${file} → imagen sin alt o src`);
    if (name === 'link' && attrs.rel === 'canonical') canonical.push(attrs.href);
    if (name === 'meta' && attrs.property === 'og:image') ogImages.push(attrs.content);
    for (const ref of [attrs.src, attrs.href]) {
      if (!ref) continue;
      const url = new URL(ref, page);
      if (url.origin === origin) localFile(url, file);
    }
  }
  assert.equal(headings, 1, `${file} → se espera un solo h1`);
  assert.deepEqual(canonical, [page.href], `${file} → canonical incorrecto`);
  assert(ogImages.length && ogImages.every(Boolean), `${file} → falta og:image`);
  for (const image of ogImages) localFile(new URL(image), file);
}

const feed = readFileSync('dist/rss.xml', 'utf8');
const links = [...feed.matchAll(/<link>(.*?)<\/link>/g)];
const items = feed.match(/<item\b/g) || [];
assert(items.length && links.length === items.length + 1, 'Faltan notas o enlaces en el RSS');
assert.equal(links[0][1], origin + base, 'La portada del RSS no coincide');
for (const [, link] of links) {
  assert(files.includes(localFile(new URL(link), 'rss.xml')), link);
}
console.log(`${files.length} páginas y RSS verificados.`);
