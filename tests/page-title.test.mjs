import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { buildPageTitle } from '../source/lib/page-title.mjs'

const SITE = 'Identidad Artificial'

test('la portada conserva su título propio', () => {
  assert.equal(buildPageTitle(SITE, SITE), 'Identidad Artificial | Blog de IA en Español')
})

test('un título corto lleva la marca', () => {
  assert.equal(buildPageTitle('Tokenizador', SITE), 'Tokenizador — Identidad Artificial')
})

test('la marca se omite solo a partir de 61 caracteres', () => {
  assert.equal(buildPageTitle('a'.repeat(37), SITE).length, 60)
  assert.equal(buildPageTitle('a'.repeat(38), SITE), 'a'.repeat(38))
})

test('seoTitle solo sustituye al título en los metadatos para buscadores y redes', () => {
  const post = readFileSync('source/layouts/PostLayout.astro', 'utf8')
  const tutorial = readFileSync('source/pages/tutoriales/[slug].astro', 'utf8')
  const base = readFileSync('source/layouts/BaseLayout.astro', 'utf8')
  assert.match(readFileSync('source/pages/[slug].astro', 'utf8'), /seoTitle=\{post\.data\.seoTitle\}/)
  assert.match(post, /<BaseLayout\s+title=\{seoTitle \?\? title\}/)
  assert.match(post, /headline: title,/)
  assert.match(post, /<Breadcrumbs category=\{category\} title=\{title\}/)
  assert.match(post, /<h1[^>]*>\s*\{title\}\s*<\/h1>/)
  assert.match(tutorial, /<BaseLayout title=\{tutorial\.data\.seoTitle \?\? tutorial\.data\.title\}/)
  assert.match(tutorial, /headline: tutorial\.data\.title,/)
  assert.match(tutorial, /<h1>\{tutorial\.data\.title\}<\/h1>/)
  for (const tag of ['<title>{fullTitle}</title>', 'property="og:title" content={fullTitle}', 'name="twitter:title" content={fullTitle}']) assert.ok(base.includes(tag), tag)
})
