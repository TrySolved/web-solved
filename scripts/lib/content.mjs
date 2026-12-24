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
  if (path.basename(file).replace(/\.(json|html)$/, '') !== p.slug) {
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

// <slug>.html: el formato que escribe Make. Una cabecera de "clave: valor" en un
// comentario y, debajo, el cuerpo tal cual. No hay que escapar nada, que es lo que
// lo hace fácil de generar desde Make. Formato en content/blog/FORMATO.md.
function parseHtml(text, file) {
  const m = text.match(/^\s*<!--([\s\S]*?)-->\s*/);
  if (!m) throw new Error(`${file}: falta la cabecera <!-- … -->`);
  const h = {};
  for (const line of m[1].split(/\r?\n/)) {
    const i = line.indexOf(':');
    if (i > 0) h[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  const cat = h.category ? [{ slug: h.category, name: h.categoryName || h.category }] : [];
  return {
    slug: path.basename(file, '.html'),
    title: h.title,
    excerpt: h.excerpt,
    datePublished: h.datePublished,
    dateModified: h.dateModified,
    author: h.author,
    status: h.status,
    categories: cat,
    featured: h.image ? { url: h.image, alt: h.imageAlt || '' } : null,
    contentHtml: text.slice(m[0].length).trim(),
  };
}

// Todos los posts publicados (status distinto de "draft"), de más nuevo a más viejo.
export async function getPosts() {
  const files = (await fs.readdir(CONTENT_DIR)).filter((f) => /\.(json|html)$/.test(f));
  const posts = [];
  const vistos = new Set();
  for (const f of files) {
    const full = path.join(CONTENT_DIR, f);
    const text = await fs.readFile(full, 'utf8');
    const raw = f.endsWith('.html') ? parseHtml(text, full) : JSON.parse(text);
    if (vistos.has(raw.slug)) throw new Error(`${full}: el slug "${raw.slug}" está dos veces (.json y .html)`);
    vistos.add(raw.slug);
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
