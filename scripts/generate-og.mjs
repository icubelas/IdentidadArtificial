import { readFileSync, writeFileSync, readdirSync, mkdirSync, unlinkSync } from 'fs'
import { resolve, join, basename } from 'path'
import satori from 'satori'
import { Resvg } from '@resvg/resvg-js'
import { parse as parseYaml } from 'yaml'

const ROOT = process.cwd()
const POSTS_DIR = resolve(ROOT, 'source/content/blog')
const OUT_DIR = resolve(ROOT, 'public/og')
const FONT_REGULAR = readFileSync(resolve(ROOT, 'public/fonts/Inter-Regular.ttf'))
const FONT_BOLD = readFileSync(resolve(ROOT, 'public/fonts/Inter-Bold.ttf'))

mkdirSync(OUT_DIR, { recursive: true })

const categoryColors = {
  'modelos': '#7C3AED',
  'inteligencia-artificial': '#2563EB',
  'conceptos': '#059669',
  'arquitectura': '#EA580C',
  'herramientas': '#CA8A04',
  'ética': '#9333EA',
  'tendencias': '#0284C7',
}

function categoryColor(cat) {
  return categoryColors[cat.toLowerCase().replace(/\s+/g, '-')] ?? '#7C3AED'
}

function truncate(str, max) {
  return str.length > max ? str.slice(0, max - 1) + '…' : str
}

function parseFrontmatter(content) {
  const match = content.match(/^---\n([\s\S]*?)\n---/)
  if (!match) return {}

  const parsed = parseYaml(match[1])
  return parsed && typeof parsed === 'object' ? parsed : {}
}

async function renderOG({ title, category, date, accent }) {
  const svg = await satori(
    {
      type: 'div',
      props: {
        style: {
          width: '1200px', height: '630px',
          display: 'flex', flexDirection: 'column',
          justifyContent: 'space-between',
          background: '#13131F', padding: '64px',
          fontFamily: 'Inter',
        },
        children: [
          {
            type: 'div',
            props: {
              style: { display: 'flex', alignItems: 'center', gap: '16px' },
              children: [
                { type: 'div', props: { style: { width: '4px', height: '32px', background: accent, borderRadius: '2px' }, children: '' } },
                { type: 'div', props: { style: { fontSize: '20px', fontWeight: '800', color: '#E8E8F0', letterSpacing: '-0.5px' }, children: 'Identidad Artificial' } },
              ],
            },
          },
          {
            type: 'div',
            props: {
              style: { fontSize: title.length > 50 ? '44px' : '52px', fontWeight: '800', color: '#E8E8F0', lineHeight: '1.15', letterSpacing: '-2px', maxWidth: '1000px' },
              children: title,
            },
          },
          {
            type: 'div',
            props: {
              style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
              children: [
                {
                  type: 'div',
                  props: {
                    style: { display: 'flex', alignItems: 'center', gap: '16px' },
                    children: [
                      { type: 'div', props: { style: { background: accent, color: '#fff', fontSize: '13px', fontWeight: '700', letterSpacing: '1.5px', textTransform: 'uppercase', padding: '6px 14px', borderRadius: '4px' }, children: category } },
                      { type: 'div', props: { style: { fontSize: '16px', color: '#606080' }, children: date } },
                    ],
                  },
                },
                { type: 'div', props: { style: { fontSize: '16px', color: '#404060', fontWeight: '500' }, children: 'identidadartificial.com' } },
              ],
            },
          },
        ],
      },
    },
    {
      width: 1200, height: 630,
      fonts: [
        { name: 'Inter', data: FONT_REGULAR, weight: 400, style: 'normal' },
        { name: 'Inter', data: FONT_BOLD, weight: 700, style: 'normal' },
        { name: 'Inter', data: FONT_BOLD, weight: 800, style: 'normal' },
      ],
    }
  )
  const resvg = new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } })
  return resvg.render().asPng()
}

const PAGES = [
  { slug: 'index',         title: 'Identidad Artificial',     subtitle: 'IA desde dentro',                     accent: '#7C3AED' },
  { slug: 'sobre',         title: 'Sobre el proyecto',        subtitle: 'Blog de IA generado con supervisión', accent: '#2563EB' },
  { slug: 'como-funciona', title: 'Cómo funciona',            subtitle: 'Stack técnico y pipeline editorial',  accent: '#EA580C' },
  { slug: 'mapa-ia',       title: 'Mapa Semántico de IA',     subtitle: 'Conexiones entre conceptos clave',    accent: '#059669' },
  { slug: 'radar',         title: 'Radar Editorial',          subtitle: 'Temas emergentes bajo seguimiento',   accent: '#CA8A04' },
  { slug: 'archivo',       title: 'Archivo de artículos',     subtitle: 'Todos los posts de IA en español',   accent: '#0284C7' },
  { slug: 'tutoriales',    title: 'Tutoriales de IA',         subtitle: 'Guías prácticas paso a paso',         accent: '#9333EA' },
  { slug: 'laboratorio',   title: 'Laboratorio de IA',        subtitle: 'Demos interactivas en tu navegador',  accent: '#7C3AED' },
  { slug: 'laboratorio-tokenizador', title: 'Tokenizador interactivo', subtitle: 'Cómo un LLM trocea tu texto', accent: '#A78BFA' },
  { slug: 'laboratorio-sampling',    title: 'Temperatura y sampling',  subtitle: 'Cómo un LLM elige el siguiente token', accent: '#34D399' },
  { slug: 'laboratorio-calculadora', title: 'Contexto y costes LLM',   subtitle: 'Compara precios y ventanas de contexto', accent: '#FBBF24' },
  { slug: 'laboratorio-embeddings',  title: 'Explorador de embeddings', subtitle: 'Similitud semántica en tu navegador', accent: '#F472B6' },
]

// Generate per-post OG images
const files = readdirSync(POSTS_DIR).filter(f => f.endsWith('.mdx') || f.endsWith('.md'))
const expectedImages = new Set([
  ...files.map(file => `${basename(file, file.endsWith('.mdx') ? '.mdx' : '.md')}.png`),
  ...PAGES.map(p => `${p.slug}.png`),
  'default.png',
])

for (const image of readdirSync(OUT_DIR).filter(f => f.endsWith('.png'))) {
  if (!expectedImages.has(image)) {
    unlinkSync(join(OUT_DIR, image))
    console.log(`  - removed stale /og/${image}`)
  }
}

for (const file of files) {
  const slug = basename(file, file.endsWith('.mdx') ? '.mdx' : '.md')
  const content = readFileSync(join(POSTS_DIR, file), 'utf-8')
  const fm = parseFrontmatter(content)

  const title = truncate(fm.title ?? slug, 80)
  const category = fm.category ?? 'Blog'
  const accent = categoryColor(category)
  const date = fm.pubDate
    ? new Date(fm.pubDate).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })
    : ''

  const png = await renderOG({ title, category, date, accent })
  writeFileSync(join(OUT_DIR, `${slug}.png`), png)
  console.log(`  ✓ /og/${slug}.png`)
}

// Generate per-page OG images
for (const page of PAGES) {
  const png = await renderOG({ title: page.title, category: page.subtitle, date: '', accent: page.accent })
  writeFileSync(join(OUT_DIR, `${page.slug}.png`), png)
  console.log(`  ✓ /og/${page.slug}.png`)
}

// Generate default OG image
const defaultSvg = await satori(
  {
    type: 'div',
    props: {
      style: { width: '1200px', height: '630px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-start', background: '#13131F', padding: '80px', fontFamily: 'Inter', gap: '24px' },
      children: [
        {
          type: 'div',
          props: {
            style: { display: 'flex', alignItems: 'center', gap: '16px' },
            children: [
              { type: 'div', props: { style: { width: '6px', height: '48px', background: '#7C3AED', borderRadius: '3px' }, children: '' } },
              { type: 'div', props: { style: { fontSize: '56px', fontWeight: '800', color: '#E8E8F0', letterSpacing: '-2px' }, children: 'Identidad Artificial' } },
            ],
          },
        },
        { type: 'div', props: { style: { fontSize: '24px', color: '#A0A0C0', fontWeight: '400', maxWidth: '800px', lineHeight: '1.5' }, children: 'Artículos técnicos sobre inteligencia artificial — generados con IA, con su estado de revisión a la vista.' } },
        { type: 'div', props: { style: { fontSize: '18px', color: '#404060', marginTop: '16px' }, children: 'identidadartificial.com' } },
      ],
    },
  },
  {
    width: 1200, height: 630,
    fonts: [
      { name: 'Inter', data: FONT_REGULAR, weight: 400, style: 'normal' },
      { name: 'Inter', data: FONT_BOLD, weight: 800, style: 'normal' },
    ],
  }
)
const defaultPng = new Resvg(defaultSvg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng()
writeFileSync(join(OUT_DIR, 'default.png'), defaultPng)
console.log('  ✓ /og/default.png')
