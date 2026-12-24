# content/blog — los posts del blog, sin WordPress

Un fichero `<slug>.json` por post, y sus imágenes en `media/`. Con la variable
del repo `BLOG_SOURCE=local`, `npm run build:blog` lee de aquí y no de WordPress.
Esta carpeta no se publica (`.github/site-exclude.txt`): lo que se sirve es el
`/blog/` que genera el build.

## Post nuevo: `<slug>.html` (lo que escribe Make)

Una cabecera `clave: valor` dentro de un comentario y, debajo, el cuerpo en HTML
tal cual. No hay que escapar comillas ni nada: por eso es el formato de Make.

```html
<!--
title: Criterios microbiológicos en alimentos: qué exige la ley
excerpt: Una o dos frases, en una sola línea.
datePublished: 2026-12-23T00:00:00Z
author: Claudia
category: seguridad-alimentaria
categoryName: Seguridad alimentaria
image: /content/blog/media/2026/12/criterios-microbiologicos-en-alimentos.jpg
-->
<h1>Criterios microbiológicos en alimentos: qué exige la ley</h1>
<p>…</p>
```

- El nombre del fichero es el slug: sólo `a-z`, `0-9` y guiones.
- Cada valor de la cabecera en una línea. `status: draft` lo deja fuera.
- El `<h1>` del cuerpo se convierte en `<h2>` (el `<h1>` de la página es el título).

## Post migrado: `<slug>.json`

```json
{
  "slug": "coste-de-mantenimiento-por-maquina-como-calcularlo",
  "title": "Coste de mantenimiento por máquina: cómo calcularlo",
  "excerpt": "Texto plano, 1-2 frases. Sale en la meta description y en la tarjeta.",
  "contentHtml": "<p>Cuerpo en HTML: <h2>, <p>, <ul>, <img src=\"/content/blog/media/2026/12/foo.jpg\" alt=\"…\">…</p>",
  "datePublished": "2026-12-22T01:00:00Z",
  "dateModified": "2026-12-22T01:00:00Z",
  "author": "Solved",
  "categories": [{ "name": "Mantenimiento", "slug": "mantenimiento" }],
  "tags": [{ "name": "GMAO", "slug": "gmao" }],
  "featured": { "url": "/content/blog/media/2026/12/coste-de-mantenimiento-por-maquina.jpg", "alt": "…" }
}
```

- **El nombre del fichero es el slug** (`<slug>.json`): el build lo comprueba.
- `contentHtml` va en **HTML con sus `<p>`**. WordPress los añadía solo
  (wpautop); aquí no hay nadie que lo haga.
- Las imágenes se suben a `media/AAAA/MM/` y se citan como
  `/content/blog/media/AAAA/MM/fichero.jpg`. El build las optimiza a
  `/blog/assets/`; no hace falta nada más.
- Las fechas en UTC con `Z`. `"status": "draft"` deja el post fuera del build.
- Los posts migrados conservan el `id` de WordPress y las URLs `/wp-content/…`
  de sus imágenes: el build las resuelve contra `media/` con la misma ruta.
