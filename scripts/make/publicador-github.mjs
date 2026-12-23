// Genera publicador-github.json: los módulos que sustituyen a los dos de WordPress en el
// Publicador de Make. node scripts/make/publicador-github.mjs > scripts/make/publicador-github.json
// En Make: copiar el JSON y pegarlo (Ctrl+V) en el lienzo del escenario.
const CAT = 'trim(lower(join(map(8.content; "text"); "")))';
const slugs = ['gestion-de-incidencias','auditorias-y-certificaciones','seguridad-alimentaria','trazabilidad'];
const names = {'gestion-de-incidencias':'Gestión de incidencias','auditorias-y-certificaciones':'Auditorías y certificaciones','seguridad-alimentaria':'Seguridad alimentaria','trazabilidad':'Trazabilidad','calidad-y-mejora-continua':'Calidad y mejora continua'};
const sw = (f) => `{{switch(${CAT}; ${slugs.map(s => `"${s}"; "${f(s)}"`).join('; ')}; "${f('calidad-y-mejora-continua')}")}}`;
const http = (id, x, url, data) => ({ id, module: 'http:ActionSendData', version: 3,
  parameters: { handleErrors: true, useNewZLibDeCompress: true },
  mapper: { url, method: 'put', serializeUrl: false, shareCookies: false, ca: '', rejectUnauthorized: true,
    followRedirect: true, useQuerystring: false, gzip: true, useMtls: false, followAllRedirects: false,
    parseResponse: true, bodyType: 'raw', contentType: 'application/json', qs: [],
    headers: [
      { name: 'Accept', value: 'application/vnd.github+json' },
      { name: 'X-GitHub-Api-Version', value: '2022-11-28' },
      { name: 'Authorization', value: 'Bearer PEGA_AQUI_EL_TOKEN_DE_GITHUB' }],
    data },
  metadata: { designer: { x, y: 300 } } });
const API = 'https://api.github.com/repos/TrySolved/web-solved/contents/content/blog';
const post = [
  '<!--',
  'title: {{1.data.titulo_seo}}',
  'excerpt: {{replace(trim(join(map(7.content; "text"); "")); "/\\s+/g"; " ")}}',
  'datePublished: {{formatDate(1.data.fecha_publicacion; "YYYY-MM-DDTHH:mm:ss[Z]"; "UTC")}}',
  'author: Claudia',
  'category: {{20.cat}}',
  'categoryName: {{20.catName}}',
  'image: /content/blog/media/{{20.mes}}/{{20.slug}}.png',
  '-->',
  '{{join(map(2.content; "text"); "")}}'].join('\n');
const flow = [
  { id: 20, module: 'util:SetVariables', version: 1, parameters: {},
    // El mismo filtro que tenía el post de WordPress: sin cuerpo de verdad no se publica.
    filter: { name: 'Cuerpo generado no vacío', conditions: [[{ a: '{{length(join(map(2.content; "text"); ""))}}', b: '800', o: 'number:greater' }]] },
    mapper: { scope: 'roundtrip', variables: [
    { name: 'rama', value: 'feat/blog-sin-wordpress' },
    { name: 'slug', value: '{{replace(replace(lower(ascii(1.data.titulo_seo; true)); "/[^a-z0-9]+/g"; "-"); "/^-+|-+$/g"; "")}}' },
    { name: 'mes', value: '{{formatDate(1.data.fecha_publicacion; "YYYY/MM"; "UTC")}}' },
    { name: 'cat', value: sw((s) => s) },
    { name: 'catName', value: sw((s) => names[s]) } ] }, metadata: { designer: { x: 0, y: 300 } } },
  { id: 21, module: 'util:SetVariable2', version: 1, parameters: {}, mapper: { name: 'post', scope: 'roundtrip', value: post }, metadata: { designer: { x: 300, y: 300 } } },
  http(22, 600, `${API}/media/{{20.mes}}/{{20.slug}}.png`, '{"message":"blog: imagen {{20.slug}}","branch":"{{20.rama}}","content":"{{toString(3.data; "base64")}}"}'),
  http(23, 900, `${API}/{{20.slug}}.html`, '{"message":"blog: {{20.slug}}","branch":"{{20.rama}}","content":"{{base64(21.post)}}"}'),
  // Marca el tema como publicado; donde guardaba el id del post de WordPress, guarda el slug.
  { id: 24, module: 'datastore:UpdateRecord', version: 1, parameters: { datastore: 169314 },
    mapper: { key: '{{1.key}}', data: { estado: 'publicado', wp_post_id: '{{20.slug}}' }, upsert: false, overwriteArrays: false },
    metadata: { designer: { x: 1200, y: 300 } } },
];
// Formato del portapapeles de Make: { subflows: [{ flow }] }.
process.stdout.write(JSON.stringify({ subflows: [{ flow }], metadata: { version: 1 } }));
