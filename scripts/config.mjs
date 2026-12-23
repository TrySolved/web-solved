// =========================================================
// Configuración del generador del blog (WordPress headless → estático)
// WordPress (CMS/API) vive en trysolved.es; el sitio estático publicado es
// trysolved.com. Si mueves WordPress, cambia WP_API_BASE aquí o por entorno:
//   WP_API_BASE=https://otro-dominio/wp-json/wp/v2 npm run build:blog
// =========================================================

export const config = {
  // ---- Origen de datos (WordPress REST API) ----
  WP_API_BASE: process.env.WP_API_BASE || 'https://trysolved.es/wp-json/wp/v2',

  // ---- Origen de los posts: 'wp' (WordPress, hoy) o 'local' (content/blog) ----
  // 'local' lee los posts de content/blog/*.json y sus imágenes de
  // content/blog/media/, sin tocar la red. Es el paso para retirar WordPress:
  // mientras no se cambie el valor por defecto, producción sigue leyendo de WP.
  BLOG_SOURCE: process.env.BLOG_SOURCE || 'wp',
  CONTENT_DIR: 'content/blog',        // un .json por post
  MEDIA_DIR: 'content/blog/media',    // originales de las imágenes (misma ruta que /wp-content/uploads/)

  // ---- Sitio estático (destino) ----
  SITE_URL: 'https://trysolved.com',   // base canónica del sitio publicado
  BLOG_PATH: '/blog',                  // los posts viven en /blog/{slug}/

  // ---- Paginación ----
  PER_PAGE: 100,        // máximo de la WP API por request
  POSTS_PER_PAGE: 9,    // posts por página del índice del blog

  // ---- Rutas locales (relativas a la raíz del repo) ----
  OUT_DIR: 'blog',                 // HTML generado del blog
  IMG_OUT_DIR: 'blog/assets',      // imágenes optimizadas servidas localmente
  CACHE_DIR: '.cache/blog-images', // descargas + recodificados cacheados (gitignored)

  // ---- Optimización de imágenes ----
  IMAGE_WIDTHS: [480, 768, 1200],  // anchos responsive (no se amplían si el original es menor)
  RELATED_COUNT: 3,                // posts relacionados por categoría

  ASSET_VERSION: '20260911e',      // ?v= para cache-busting de CSS/JS (igual que el resto del sitio)

  // ---- Identidad para SEO / JSON-LD ----
  ORG: {
    name: 'Solved',
    legalName: 'VOLTSTONE TECHNOLOGY SERVICES S.L.',
    url: 'https://trysolved.com/',
    logo: 'https://trysolved.com/assets/logotipo-solved.webp',
    twitter: '@solved',
    sameAs: [
      'https://www.linkedin.com/company/trysolved',
      'https://www.youtube.com/@trysolved',
    ],
  },

  // ---- Páginas estáticas del sitio (para regenerar sitemap.xml) ----
  // Solo URLs canónicas: /ruta/ sin extensión, nunca los stubs .html ni las
  // páginas noindex (las dos legales). El lastmod lo pone el generador.
  STATIC_PAGES: [
    { loc: '/',                                    changefreq: 'weekly',  priority: '1.0' },
    { loc: '/auditorias/',                         changefreq: 'monthly', priority: '0.9' },
    { loc: '/incidencias/',                        changefreq: 'monthly', priority: '0.9' },
    { loc: '/no-conformidades/',                   changefreq: 'monthly', priority: '0.9' },
    { loc: '/dashboard/',                          changefreq: 'monthly', priority: '0.9' },
    { loc: '/ia/',                                 changefreq: 'monthly', priority: '0.9' },
    { loc: '/gestion-de-activos/',                 changefreq: 'monthly', priority: '0.9' },
    { loc: '/gestor-documental/',                  changefreq: 'monthly', priority: '0.9' },
    { loc: '/integraciones/',                      changefreq: 'monthly', priority: '0.8' },
    { loc: '/casos-de-exito/',                     changefreq: 'monthly', priority: '0.8' },
    { loc: '/industria-alimentaria/',              changefreq: 'monthly', priority: '0.8' },
    { loc: '/industria-general/',                  changefreq: 'monthly', priority: '0.8' },
    { loc: '/software-gmao/',                      changefreq: 'monthly', priority: '0.8' },
    { loc: '/empleo/implementation-project-manager/', changefreq: 'monthly', priority: '0.5' },
    { loc: '/software-calidad/',                   changefreq: 'monthly', priority: '0.8' },
    { loc: '/glosario/',                           changefreq: 'weekly',  priority: '0.7' },
  ],
};

// Origen de WordPress (para detectar imágenes a localizar: /wp-content/…)
export const WP_ORIGIN = new URL(config.WP_API_BASE).origin;
