import { readdirSync, readFileSync, statSync } from 'node:fs';
import assert from 'node:assert/strict';

const origin = new URL(process.env.SITE_URL || 'https://meabe.ar').origin;
const base = (process.env.BASE_PATH || '/').replace(/\/*$/, '/');
const files = readdirSync('dist', { recursive: true })
  .filter(file => file.endsWith('.html'))
  .map(file => file.replaceAll('\\', '/'));
assert(files.includes('index.html'), 'Falta la portada');
const brand = 'Armando Meabe';
const navigation = [
  ['', 'Portada'], ['historias/', 'Historias'], ['aficiones/', 'Aficiones'],
  ['reflexiones/', 'Reflexiones'], ['vicios-de-caballero/', 'Vicios de Caballero'],
  ['archivo/', 'Archivo'], ['autor/', 'Sobre mí']
].map(([path, label]) => [base + path, label]);
const legacy = ['relojeria', 'escritura', 'objetos', 'el-buen-beber', 'meditaciones']
  .map(slug => slug + '/index.html');
for (const file of legacy) assert(files.includes(file), `Falta la redirección de ${file}`);

function checkHome(html) {
  assert(html.includes(`<title>${brand}</title>`), 'Título de portada incorrecto');
  assert.equal(html.match(/<h1\b[^>]*>\s*<a\b[^>]*>([^<]+)<\/a>/)?.[1].trim(), brand, 'Firma de portada incorrecta');
  const desktop = html.match(/<nav\b[^>]*class="sections"[^>]*>(.*?)<\/nav>/s)?.[1];
  const mobile = html.match(/<dialog\b[^>]*id="menu"[^>]*>.*?<nav\b[^>]*>(.*?)<\/nav>/s)?.[1];
  for (const [region, menu] of [['escritorio', desktop], ['celular', mobile]]) {
    assert(menu, `Falta la navegación en ${region}`);
    const links = [...menu.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([^<]*)/g)];
    assert.deepEqual(links.map(([, href, label]) => [href, label.trim()]), navigation,
      `Navegación incorrecta en ${region}`);
  }
}

function localFile(url, from) {
  const message = `${from} → ${url.href}`;
  assert(url.origin === origin && url.pathname.startsWith(base), message);
  const path = decodeURIComponent(url.pathname.slice(base.length)) +
    (url.pathname.endsWith('/') ? 'index.html' : '');
  assert(statSync('dist/' + path, { throwIfNoEntry: false })?.isFile(), message);
  return path;
}

const pages = [];
const posts = [];
for (const file of files) {
  const page = new URL(base + file.replace(/index\.html$/, ''), origin);
  const html = readFileSync('dist/' + file, 'utf8');
  if (legacy.includes(file)) {
    const target = html.match(/<meta http-equiv="refresh" content="\d+;url=([^"]+)"/i)?.[1];
    assert(target, `${file} → falta el destino de la redirección`);
    const path = localFile(new URL(target, page), file);
    assert(files.includes(path) && !legacy.includes(path), `${file} → destino inválido: ${path}`);
    continue;
  }
  if (file === 'index.html') checkHome(html);
  pages.push(page.href);
  assert.equal(html.match(/G-ZGYD3ESHME/g)?.length, 1, file);
  assert(!html.includes('src="https://www.googletagmanager.com/'), file);
  const json = html.match(/<script type="application\/ld\+json">(.+?)<\/script>/s);
  assert(json, file);
  const graph = JSON.parse(json[1])['@graph'];
  const author = graph.find(node => node['@type'] === 'Person');
  assert.equal(author.name, brand);
  assert.equal(author.url, origin + base + 'autor/');
  assert(graph.some(node => node['@type'] === 'WebSite' && node.url === origin + base));
  const post = graph.find(node => node['@type'] === 'BlogPosting');
  if (post) {
    posts.push(page.href);
    assert.equal(post.url, page.href);
    assert.equal(post.author['@id'], author['@id']);
    assert(post.headline && post.datePublished && post.dateModified >= post.datePublished, file);
    localFile(new URL(post.image), file);
    localFile(new URL(base + 'portadas/' + file.split('/')[0] + '.webp', origin), file);
  }
  let headings = 0;
  const canonical = [];
  const ogImages = [];
  const siteNames = [];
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
    if (name === 'meta' && attrs.property === 'og:site_name') siteNames.push(attrs.content);
    for (const ref of [attrs.src, attrs.href]) {
      if (!ref) continue;
      const url = new URL(ref, page);
      if (url.origin === origin) localFile(url, file);
    }
  }
  assert.equal(headings, 1, `${file} → se espera un solo h1`);
  assert.deepEqual(canonical, [page.href], `${file} → canonical incorrecto`);
  assert.deepEqual(siteNames, [brand], `${file} → og:site_name incorrecto`);
  assert(ogImages.length && ogImages.every(Boolean), `${file} → falta og:image`);
  for (const image of ogImages) localFile(new URL(image), file);
}

const feed = readFileSync('dist/rss.xml', 'utf8');
assert.equal(feed.match(/<channel>\s*<title>(.*?)<\/title>/)?.[1], brand, 'Nombre incorrecto en el RSS');
const links = [...feed.matchAll(/<link>(.*?)<\/link>/g)];
const items = feed.match(/<item\b/g) || [];
assert(items.length && links.length === items.length + 1, 'Faltan notas o enlaces en el RSS');
assert.equal(links[0][1], origin + base, 'La portada del RSS no coincide');
for (const [, link] of links) {
  assert(files.includes(localFile(new URL(link), 'rss.xml')), link);
}
assert.deepEqual(posts.sort(), links.slice(1).map(match => match[1]).sort());
const robots = readFileSync('dist/robots.txt', 'utf8');
assert(robots.includes('Sitemap: ' + origin + base + 'sitemap-index.xml'));
function locations(path) {
  return [...readFileSync('dist/' + path, 'utf8').matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
}
const listed = locations('sitemap-index.xml').flatMap(link => locations(localFile(new URL(link), 'sitemap')));
assert.deepEqual(listed.sort(), pages.sort());
console.log(pages.length, 'páginas,', posts.length, 'artículos, redirecciones, RSS y sitemap verificados.');
