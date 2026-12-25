# Technical SEO Audit — identidadartificial.com

**Fecha del análisis:** 2026-06-01  
**Dominio:** https://identidadartificial.com  
**Estado documental:** Histórico. Esta auditoría conserva la evidencia observada el 1 de junio de 2026 y ya no define el estado operativo actual.
**Stack analizado entonces:** Astro 6 · Cloudflare Workers · Output estático
**Estado actual de arquitectura:** consulta [`README.md`](README.md) y [`CLAUDE.md`](CLAUDE.md). El proyecto usa Astro 7, salida server y prerender explícito.

**Corrección (2026-12-25):** esta auditoría daba por hecho que las URL retiradas respondían HTTP 410. En producción responden **404**: los assets estáticos contestan antes de que la petición llegue al middleware, que es quien generaría el 410. Comprobado ese día en 13 rutas retiradas (artículos, etiquetas, prefijos y sitemaps de WordPress). Para la desindexación basta con el 404.

---

## Technical Score: 88 / 100

| Categoría | Estado | Score |
|-----------|--------|-------|
| Crawlability | ✅ pass | 18/20 |
| Indexability | ✅ pass | 18/20 |
| Security | ✅ pass | 20/20 |
| URL Structure | ✅ pass | 18/20 |
| Mobile | ✅ pass | 20/20 |
| Core Web Vitals | ✅ pass | 17/20 (estimado, sin datos CrUX) |
| Structured Data | ✅ pass | 20/20 |
| JS Rendering | ✅ pass | 20/20 |
| IndexNow | ✅ implementado | Notificación tras despliegue |

---

## Análisis de Google Search Console (2026-05-29)

Basado en `reports/url-inspection-2026-05-29.json`:

| Categoría | URLs | Estado |
|-----------|------|--------|
| Submitted and indexed | 19 | ✅ |
| Excluded by noindex (intencionado) | 6 | ✅ correcto |
| Crawled - not indexed | 1 | ⏳ claude-opus-4-8 (muy reciente) |
| Discovered - not indexed | 2 | ⏳ tutoriales (pendiente de rastreo) |
| URL unknown to Google | 18 | ⚠️ categorías + tags nuevos (en sitemap, no rastreados aún) |
| Not found (404) | 1 | ⚠️ /tag/chatgpt/ (ver nota) |

**Nota /tag/chatgpt/:** En la fecha del análisis estaba retirada y se atribuyó el 404 de GSC a la caché. Desde entonces la etiqueta se ha recuperado y responde 200 (2026-12-25).

---

## 1. Crawlability

### robots.txt
```
User-agent: *
Allow: /
Sitemap: https://identidadartificial.com/sitemap-index.xml
```
- ✅ No bloquea ningún recurso importante
- ✅ 10 crawlers AI explícitamente permitidos (GPTBot, ClaudeBot, PerplexityBot, etc.)
- ✅ Sitemap referenciado

### Sitemap XML
- ✅ `/sitemap-index.xml` + `/sitemap-0.xml` generados por `@astrojs/sitemap`
- ✅ 37 URLs indexadas (18 posts + 3 tutoriales + 6 categorías + 14 tags + páginas estáticas)
- ✅ `lastmod` real de cada archivo fuente (no fecha de build)
- ✅ Excluye: paginación, legales, posts retirados, `/metricas/`
- ✅ Páginas de categoría y etiquetas con `lastmod` basado en el artículo más reciente

### Profundidad de rastreo
- Homepage → Post: 1 clic ✅
- Homepage → Categoría: 1 clic ✅
- Homepage → Tutorial: 1 clic ✅
- Ninguna página importante a más de 2 clics del homepage ✅

### Gestión de URLs retiradas (migración WordPress)
- ✅ 7 posts retirados: HTTP 404 (el 410 del middleware no llega a servirse)
- ✅ Tags inválidos (comet, hugging-face, etc.): HTTP 404
- ✅ Prefijos WordPress (`/wp-content/`, `/wp-admin/`): HTTP 404
- ✅ Sitemaps WordPress legacy (`/post-sitemap.xml`, `/post_tag-sitemap.xml`): HTTP 404
- ✅ www → naked domain: 301

---

## 2. Indexability

### Canonical tags
- ✅ Canonical auto-generado desde `Astro.url` en `BaseLayout.astro`
- ✅ `trailingSlash: 'always'` — consistencia total de URLs
- ✅ Posts retirados: HTTP 404, sin página que indexar
- ✅ No hay conflictos canonical vs noindex

### Contenido duplicado
- ✅ www → naked redirect 301 activo
- ✅ Paginación excluida del sitemap
- ✅ Tags con <2 posts no generan página (evita thin content)

### Thin content
- ✅ Tags generados solo si tienen ≥2 posts
- ✅ Posts retirados con HTTP 404

### Páginas "unknown" en GSC (categorías + tags)
- Causa: son páginas nuevas del sitio Astro que Google aún no ha rastreado
- No es un error — están en el sitemap correcto
- **Acción:** Re-enviar `/sitemap-index.xml` en GSC para acelerar el rastreo

---

## 3. Security

| Header | Estado | Valor |
|--------|--------|-------|
| HTTPS | ✅ Enforced | Cloudflare SSL |
| HSTS | ✅ | `max-age=31536000; includeSubDomains; preload` |
| Content-Security-Policy | ✅ | `default-src 'self'`, script-src con Cloudflare Insights |
| X-Frame-Options | ✅ | `DENY` |
| X-Content-Type-Options | ✅ | `nosniff` |
| Referrer-Policy | ✅ | `strict-origin-when-cross-origin` |
| Permissions-Policy | ✅ | camera=(), microphone=(), geolocation=(), payment=() |

Configuración de seguridad excelente.

---

## 4. URL Structure

| Criterio | Estado |
|----------|--------|
| URLs descriptivas en español | ✅ `/que-es-rag-generacion-aumentada-por-recuperacion/` |
| Separadores con guión | ✅ |
| Trailing slash consistente | ✅ `trailingSlash: 'always'` en astro.config |
| Jerarquía lógica | ✅ `/tutoriales/{slug}/`, `/categoria/{slug}/`, `/tag/{tag}/` |
| Longitud de URLs | ✅ Ninguna >100 caracteres en el sitemap |
| Redirects (cadenas) | ✅ Solo 1 hop: `_redirects` + middleware |
| Parámetros query en URLs de contenido | ✅ Ninguno |

---

## 5. Mobile Optimization

| Criterio | Estado |
|----------|--------|
| Viewport meta tag | ✅ `width=device-width, initial-scale=1` |
| Diseño responsive | ✅ Tailwind v4 mobile-first |
| Touch targets | ✅ Botones de navegación ≥48px |
| Font size base | ✅ Tailwind base = 16px |
| Sin scroll horizontal | ✅ |
| Mobile-first indexing | ✅ GSC confirma `"crawledAs": "MOBILE"` en todos los rastreos |

---

## 6. Core Web Vitals

*Sin datos CrUX disponibles (requiere Google API). Estimación basada en análisis de código.*

| Métrica | Target | Estimación | Base |
|---------|--------|-----------|------|
| LCP | <2.5s | ~1.5s | `fetchpriority="high"` en hero image, AVIF quality=30, CSS inlinado |
| INP | <200ms | ~50ms | Astro static, mínimo JS de hidratación |
| CLS | <0.1 | ~0.0 | Aspect ratio explícito en imágenes, `font-size-adjust: from-font` |

**Técnicas de rendimiento implementadas:**
- Speculation Rules API: prefetch eager + prerender moderate en links internos
- View Transitions API: crossfade entre páginas
- `fetchpriority="high"` en hero image del primer post
- AVIF quality=30 + srcset [320, 400, 500, 600, 720, 800, 1000, 1200px]
- CSS inlinado en build (`inlineStylesheets: 'always'`)
- Webfonts locales con preload (sin bloqueo externo)
- Cloudflare edge cache: `/_astro/*` con `max-age=31536000, immutable`

---

## 7. Structured Data

| Schema | Páginas | Estado |
|--------|---------|--------|
| `Article` | Posts (18) | ✅ |
| `BreadcrumbList` | Posts + categorías | ✅ |
| `Person` | Posts + /sobre/ | ✅ con knowsAbout + sameAs |
| `Organization` | Homepage | ✅ |
| `WebSite` + `SearchAction` | Homepage | ✅ |
| `Blog` + `BlogPosting` | Homepage | ✅ |
| `CollectionPage` + `ItemList` | Categorías, tags, /archivo/ | ✅ |
| `WebPage` | /como-funciona/ | ✅ (antes `TechArticle`) |
| `Dataset` | /mapa-ia/, /radar/ | ✅ |

Sin errores de validación conocidos. Rich Results habilitados en 13+ posts (GSC confirma `richResultsVerdict: "PASS"`).

---

## 8. JavaScript Rendering

| Criterio | Estado |
|----------|--------|
| Output mode en la fecha del análisis | ✅ `output: 'static'` en astro.config |
| Contenido visible sin JS | ✅ HTML puro en respuesta inicial |
| Canonical en HTML inicial | ✅ No depende de JS |
| Meta robots en HTML inicial | ✅ |
| Structured data en HTML inicial | ✅ JSON-LD en `<head>` estático |
| Excepción dinámica | `/api/search-console/report.json.ts` (`prerender: false`) — solo uso interno |

Sitio 100% server-side rendered en build. Sin issues de JS SEO.

---

## 9. IndexNow Protocol

| Estado | ✅ Implementado |
|--------|--------------------|

IndexNow permite notificar a Bing, Yandex y Naver inmediatamente cuando se publica o actualiza contenido. El proyecto lo implementa mediante `scripts/submit-indexnow.mjs`, que deriva las URLs del sitemap desplegado.

La notificación se ejecuta mediante `scripts/submit-indexnow.mjs` después del despliegue y deriva las URLs del sitemap público, manteniéndolas sincronizadas con el contenido publicado.

---

## Issues Críticos
*Ninguno.*

---

## Issues Alta Prioridad (esta semana)

1. **Re-enviar sitemap en GSC** — Las 6 categorías y 12+ tags están en el sitemap pero Google no los ha rastreado. Ir a GSC → Sitemaps → Re-enviar `https://identidadartificial.com/sitemap-index.xml`.

2. **Solicitar inspección de `/tag/chatgpt/`** — GSC mostraba 404. La página vuelve a existir y responde 200 (2026-12-25).

---

## Issues Media Prioridad (este mes)

1. **Refrescar Search Console** — Los informes locales son de julio de 2026; actualizar reportes antes de solicitar nuevas indexaciones.

2. **Rendimiento del build** — Revisar los chunks superiores a 500 KB y las imágenes fuente grandes.

3. **`Person.description` en schema** — Añadir descripción textual del autor en `PostLayout.astro`. Ver GEO-ANALYSIS.md para el texto recomendado.

---

## Issues Baja Prioridad (backlog)

1. **CCBot en robots.txt** — Permitido actualmente. Considerar bloquear si no se quiere contribuir al dataset de entrenamiento de Common Crawl (no afecta a búsqueda).

2. **llms-full.txt como endpoint dinámico** — Si el Worker falla, el corpus no es accesible. Considerar generar también versión estática en build como fallback.

3. **`sobre-el-proyecto/`** — URL del WordPress viejo aún indexada en GSC (redirige 301 a /sobre/). Se resolverá sola con el tiempo a medida que Google actualice su índice.

---

## Estado migración WordPress → Astro

| Issue | Estado | Detalle |
|-------|--------|---------|
| Posts retirados | ✅ Resuelto | HTTP 404 |
| Tags inválidos (comet, etc.) | ✅ Resuelto | HTTP 404 |
| Prefijos WP (/wp-content/, etc.) | ✅ Resuelto | HTTP 404 |
| Sitemaps WP (/post-sitemap.xml, etc.) | ✅ Resuelto | HTTP 404 |
| /sobre-el-proyecto/ | ✅ Resuelto | 301 → /sobre/ en `_redirects` |
| /tag/chatgpt/ en GSC como 404 | ✅ Resuelto | La página vuelve a existir y responde 200 |
| Categorías "unknown to Google" | ⚠️ Pendiente | En sitemap; re-enviar sitemap en GSC |

**Conclusión histórica de la migración:** En la fecha del análisis se recomendó re-enviar el sitemap en GSC y solicitar re-inspección. Verifica el estado actual con los comandos documentados antes de actuar.
