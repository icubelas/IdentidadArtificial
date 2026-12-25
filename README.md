# Identidad Artificial

Blog técnico en español sobre IA generativa. El contenido lo generan modelos de IA con revisión humana obligatoria. La arquitectura, el proceso y los metadatos de cada post son públicos.

**Sitio:** [identidadartificial.com](https://identidadartificial.com)

---

## Stack

- **Astro 7** — renderizado en Cloudflare Workers con prerender de contenido y JavaScript mínimo para interacción
- **Tailwind CSS v4** — estilos inlinados en build
- **MDX** — posts con frontmatter validado con Zod
- **Cloudflare Workers + Assets** — Worker server-side, assets estáticos y despliegue automático mediante GitHub Actions
- **Sharp** — optimización de imágenes hero en build time (AVIF quality 30 + srcset); JPEG quality 75 para `og:image`
- **Satori + @resvg/resvg-js** — imágenes Open Graph de texto generadas en prebuild (fallback cuando no hay `heroImage`)

## Rendimiento web

- **View Transitions API** — crossfade suave entre páginas (cross-document, respeta `prefers-reduced-motion`)
- **Speculation Rules API** — prefetch `eager` + prerender `moderate` de enlaces internos para navegación casi instantánea
- **`fetchpriority="high"`** — priorización explícita de la imagen LCP en las cards destacadas
- **`font-size-adjust: from-font`** — elimina CLS al cargar Inter sincronizando el x-height con la fuente de respaldo
- **`text-wrap: balance/pretty`** — equilibrado de títulos y eliminación de huérfanos en párrafos
- **Sin forced reflow** — `visualViewport.width/height` en lugar de `window.innerWidth/Height` en `AITimeline.astro`; no fuerza layout flush en el critical path
- **AVIF quality 30** — ~30% menos peso que quality 50 en todas las imágenes hero (PostCard + PostLayout + global Sharp)
- **Aspect ratio alineado con contenedor** — PostCard genera imágenes a 800×310 (2.58:1) igualando el ratio del `.mona-card-img` (140px alto); elimina píxeles descartados por `object-fit: cover`

## Estructura

```
source/
  assets/post/         ← imágenes hero de los posts
  content/blog/        ← posts .mdx
  content/tutoriales/  ← tutoriales paso a paso .mdx
  components/          ← componentes Astro de interfaz y herramientas
  data/generated/      ← artefactos IA generados en build-time
  layouts/             ← BaseLayout y PostLayout
  middleware.ts        ← 301 www→non-www + 410 Gone para URLs retiradas, posts eliminados y tags sin página
  pages/               ← rutas del sitio
scripts/
  generate-og.mjs                      ← generador de OG images (prebuild)
  generate-knowledge-map.mjs           ← grafo semántico
  generate-editorial-radar.mjs         ← radar editorial
  google-search-console-oauth.mjs      ← autenticación GSC
  download-search-console-report.mjs   ← informe de tráfico GSC
  inspect-search-console-urls.mjs      ← inspección de indexación GSC
  submit-search-console-sitemap.mjs    ← envío de sitemap a GSC
  submit-indexnow.mjs                  ← envío IndexNow (Bing/Yandex); deriva URLs del sitemap en vivo
docs/
  guia-crear-post.md     ← instrucciones para generar posts
  guia-crear-tutorial.md ← instrucciones para generar tutoriales
  archive/               ← planes, especificaciones y auditorías históricas; no son guía operativa
public/
  fonts/             ← Inter TTF para satori
  _headers           ← cabeceras de seguridad para Cloudflare
wrangler.toml
astro.config.mjs
```

## Desarrollo local

```bash
npm install
npm run dev
```

## Build y despliegue

```bash
npm run build    # build:data → OG images → astro build
npm run deploy   # build completo + wrangler deploy (manual)
```

Al hacer push a `main`, GitHub Actions instala las dependencias, ejecuta las pruebas y la comprobación de Astro, construye el sitio y lo despliega en Cloudflare. El flujo usa los secretos `CLOUDFLARE_API_TOKEN` y `CLOUDFLARE_ACCOUNT_ID` de GitHub. Tras el despliegue, intenta notificar a IndexNow. También puede ejecutarse manualmente desde GitHub Actions.

Como alternativa, `npm run deploy` despliega desde el equipo local y requiere credenciales de Cloudflare configuradas en Wrangler.

## SEO y GEO

El sitio implementa SEO técnico clásico y GEO (Generative Engine Optimization) para visibilidad en motores de respuesta:

**Schema.org por tipo de página:**
- Home: `WebSite` + `Organization` + `Blog` + `Person` (autor)
- Posts: `Article` con `author.sameAs` → LinkedIn + GitHub
- Tutoriales: `Article` con `articleSection: Tutorial` + `ItemList` en índice
- `/como-funciona/`: `TechArticle`
- `/mapa-ia/`: `Dataset`
- `/archivo/`: `CollectionPage` + `ItemList` completo
- `/radar/`: `CollectionPage` + `ItemList` de temas
- `/sobre/`: `Person` con `jobTitle`, `knowsAbout` y `sameAs`

**robots.txt:** todos los crawlers IA autorizados — GPTBot, ChatGPT-User, PerplexityBot, ClaudeBot, Google-Extended (Gemini training), OAI-SearchBot, Bytespider, Applebot-Extended, CCBot, anthropic-ai.

**IndexNow:** `scripts/submit-indexnow.mjs` notifica a Bing, Yandex y otros motores compatibles en cada despliegue. Las URLs se derivan en tiempo real del sitemap desplegado (`/sitemap-index.xml`), sin hardcoding — siempre en sync con lo publicado.

**llms.txt:** lista artículos individuales con descripciones. Declara permisos RSL 1.0 (indexing, training, citation required). Charset UTF-8 explícito vía `_headers`.

**llms-full.txt:** `source/pages/llms-full.txt.js` genera el corpus completo durante el build y lo publica como `/llms-full.txt`.

**Sitemap:** `lastmod` real de cada archivo fuente, excluye páginas legales y paginación, detecta subdirectorios (`tutoriales/index.astro`) vía `addSubdirectoryIndexFiles`.

**Cabeceras:** `_headers` protege los assets estáticos y `source/middleware.ts` aplica las cabeceras de seguridad a las respuestas HTML y API del Worker.

## Métricas privadas

La ruta `/metricas/` permite consultar Search Console desde la web y descargar un informe JSON/CSV. Las credenciales no se exponen al navegador: viven como variables del Worker.

Para desarrollo local, copia `.dev.vars.example` a `.dev.vars` y completa los valores. Para producción, guarda los secretos en Cloudflare:

```bash
npx wrangler secret put GOOGLE_SEARCH_CONSOLE_CLIENT_ID
npx wrangler secret put GOOGLE_SEARCH_CONSOLE_CLIENT_SECRET
npx wrangler secret put GOOGLE_SEARCH_CONSOLE_REFRESH_TOKEN
npx wrangler secret put METRICS_ACCESS_TOKEN
```

`GOOGLE_SEARCH_CONSOLE_SITE_URL` no es secreto; puede ir en `.dev.vars` o en `[vars]` de `wrangler.toml`.

Si `npm run gsc:oauth` devuelve `redirect_uri_mismatch`, registra en el cliente OAuth de Google Cloud la URI indicada por el script. Por defecto es `http://127.0.0.1:8787/oauth2callback`; si el cliente ya tiene otra URI local autorizada, configúrala en `.dev.vars` con `GOOGLE_SEARCH_CONSOLE_REDIRECT_URI`.

## Crear un post

Lee [`docs/guia-crear-post.md`](docs/guia-crear-post.md). Cualquier modelo de IA puede seguir esa guía para producir posts compatibles con el formato del blog.

## Transparencia

Cada post incluye un bloque con el modelo que lo generó, la fecha, el prompt base y si fue revisado por un humano. Si un post corrige errores de una versión anterior, el motivo queda visible en el mismo post mediante el campo `correctionNote`.
