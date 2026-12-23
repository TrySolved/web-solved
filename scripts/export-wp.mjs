#!/usr/bin/env node
// =========================================================
// export-wp.mjs — Saca TODOS los posts publicados de WordPress al repo.
//
//   npm run export:wp
//
// Escribe content/blog/<slug>.json (la misma forma que usa el build) y baja
// cada imagen —la destacada y las del cuerpo— a content/blog/media/ con la
// ruta que tenía bajo /wp-content/uploads/. Las URLs del contenido NO se
// reescriben: el build las resuelve contra esa carpeta (lib/images.mjs), y
// así el HTML que sale es idéntico al de hoy, nombres de imagen incluidos.
//
// Idempotente: reescribe los .json y sólo descarga las imágenes que faltan.
// Es la herramienta de la migración; después de retirar WordPress no se usa.
// =========================================================
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { config, WP_ORIGIN } from './config.mjs';
import { getPosts } from './lib/wp.mjs';
import { collectImageUrls } from './lib/sanitize.mjs';
import { mediaRel, mediaPath, toCurrentOrigin } from './lib/images.mjs';
import { fetchRetry } from './lib/net.mjs';

const { CONTENT_DIR, MEDIA_DIR } = config;
const exists = (p) => fs.access(p).then(() => true, () => false);

async function bajar(url) {
  const rel = mediaRel(url);
  const dest = rel ? mediaPath(rel) : null;
  if (!dest) return { url, error: 'no es una ruta de imagen válida' };
  if (await exists(dest)) return { url, rel, nueva: false };
  const src = toCurrentOrigin(url);
  if (new URL(src, WP_ORIGIN).origin !== WP_ORIGIN) return { url, rel, error: 'origen no permitido' };
  const res = await fetchRetry(src, { redirect: 'error' });
  if (!res.ok) return { url, rel, error: `HTTP ${res.status}` };
  if (!/^image\//.test(res.headers.get('content-type') || '')) return { url, rel, error: 'no es una imagen' };
  await fs.mkdir(path.dirname(dest), { recursive: true });
  await fs.writeFile(dest, Buffer.from(await res.arrayBuffer()));
  return { url, rel, nueva: true };
}

const posts = await getPosts();
console.log(`▶ export:wp — ${posts.length} posts de ${config.WP_API_BASE}`);
await fs.mkdir(CONTENT_DIR, { recursive: true });

// Un post que ya no está publicado en WP no debe quedarse en el repo.
const vivos = new Set(posts.map((p) => `${p.slug}.json`));
for (const f of await fs.readdir(CONTENT_DIR)) {
  if (f.endsWith('.json') && !vivos.has(f)) await fs.rm(path.join(CONTENT_DIR, f));
}

let nuevas = 0;
const fallos = [];
const SLUG = /^[a-z0-9][a-z0-9-]{0,150}$/;
for (const p of posts) {
  if (!SLUG.test(p.slug)) { fallos.push(`slug no válido, post omitido: ${p.slug}`); continue; }
  const urls = new Set(collectImageUrls(p.contentHtml));
  if (p.featured?.url) urls.add(p.featured.url);
  for (const u of urls) {
    const r = await bajar(u);
    if (r.error) fallos.push(`${p.slug}: ${r.error} · ${u}`);
    else if (r.nueva) nuevas++;
  }
  const { primaryCategory, ...json } = p; // primaryCategory se deriva al leer
  await fs.writeFile(path.join(CONTENT_DIR, `${p.slug}.json`), JSON.stringify(json, null, 2) + '\n');
}

console.log(`  ✓ ${posts.length} posts en ${CONTENT_DIR}/ · ${nuevas} imágenes nuevas en ${MEDIA_DIR}/`);
if (fallos.length) {
  console.log(`  ⚠️  ${fallos.length} imágenes sin bajar (el build actual tampoco las puede usar):`);
  for (const f of fallos) console.log('     ' + f);
}
