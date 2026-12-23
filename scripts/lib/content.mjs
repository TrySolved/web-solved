// =========================================================
// Posts desde el repo: content/blog/*.json (BLOG_SOURCE=local).
//
// Devuelve exactamente la misma forma que lib/wp.mjs → getPosts(), así que el
// resto del build no distingue de dónde vienen. Formato de cada fichero en
// content/blog/FORMATO.md. Las imágenes viven en content/blog/media/ y se
// resuelven en lib/images.mjs sin tocar la red.
// =========================================================
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { config } from '../config.mjs';

const { CONTENT_DIR } = config;

// La categoría se compara por slug: los posts migrados traen el id numérico de
// WordPress y los nuevos no tienen id, así que el slug es lo único común.
const term = (t) => ({ id: t.slug, name: t.name, slug: t.slug });

function normalize(p, file) {
  for (const k of ['slug', 'title', 'contentHtml', 'datePublished']) {
    if (!p[k]) throw new Error(`${file}: falta "${k}"`);
  }
  if (!/^[a-z0-9][a-z0-9-]{0,150}$/.test(p.slug)) throw new Error(`${file}: slug no válido`);
  if (`${p.slug}.json` !== path.basename(file)) {
    throw new Error(`${file}: el nombre del fichero tiene que ser el slug (${p.slug}.json)`);
  }
  const categories = (p.categories || []).map(term);
  return {
    id: p.id ?? p.slug,
    slug: p.slug,
    title: p.title,
    contentHtml: p.contentHtml,
    excerpt: p.excerpt || '',
    datePublished: p.datePublished,
    dateModified: p.dateModified || p.datePublished,
    author: p.author || 'Solved',
    categories,
    tags: (p.tags || []).map(term),
    primaryCategory: categories[0] || null,
    featured: p.featured && p.featured.url ? { url: p.featured.url, alt: p.featured.alt || '' } : null,
  };
}

// Todos los posts publicados (status distinto de "draft"), de más nuevo a más viejo.
export async function getPosts() {
  const files = (await fs.readdir(CONTENT_DIR)).filter((f) => f.endsWith('.json'));
  const posts = [];
  for (const f of files) {
    const full = path.join(CONTENT_DIR, f);
    const raw = JSON.parse(await fs.readFile(full, 'utf8'));
    if (raw.status === 'draft') continue;
    posts.push(normalize(raw, full));
  }
  // Mismo orden que la WP API (orderby=date desc). Empate: id numérico más alto
  // primero, que es como desempata WordPress; los nuevos (sin id) por slug.
  posts.sort((a, b) =>
    b.datePublished.localeCompare(a.datePublished) ||
    (Number(b.id) || 0) - (Number(a.id) || 0) ||
    a.slug.localeCompare(b.slug));
  return posts;
}
