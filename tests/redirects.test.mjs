import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import matter from 'gray-matter'
import { getEligibleTags, isRetiredPath } from '../source/lib/content-policy.mjs'

const load = dir => readdirSync(dir).filter(name => name.endsWith('.mdx')).map(name => ({
  id: name.replace(/\.mdx$/, ''),
  data: matter(readFileSync(`${dir}/${name}`, 'utf8')).data,
  body: readFileSync(`${dir}/${name}`, 'utf8'),
}))
const posts = load('source/content/blog')
const tutorials = load('source/content/tutoriales')
const eligibleTags = getEligibleTags(posts)
const rules = readFileSync('public/_redirects', 'utf8').split('\n')
  .filter(line => line.startsWith('/')).map(line => line.trim().split(/\s+/))
const sources = new Set(rules.map(([from]) => from))

test('ninguna redirección tapa un artículo o etiqueta con página', () => {
  for (const post of posts) assert.ok(!sources.has(`/${post.id}/`), post.id)
  for (const tag of eligibleTags) assert.ok(!sources.has(`/tag/${tag}/`), tag)
})

test('los destinos existen y no encadenan redirecciones', () => {
  for (const [from, to] of rules) {
    if (to.includes(':')) continue
    assert.ok(!sources.has(to), `${from} encadena con ${to}`)
    assert.ok(!isRetiredPath(to), `${from} lleva a una ruta retirada`)
    const [, tag] = to.match(/^\/tag\/([^/]+)\/$/) ?? []
    if (tag) assert.ok(eligibleTags.has(tag), to)
    else if (!['/archivo/', '/sobre/', '/sitemap-index.xml'].includes(to)) {
      assert.ok(posts.some(post => to === `/${post.id}/`), to)
    }
  }
})

test('el contenido no enlaza rutas redirigidas', () => {
  for (const { id, body } of [...posts, ...tutorials]) {
    for (const [, href] of body.matchAll(/(?:\]\(|href=")(\/[^)"#?\s]*)/g)) assert.ok(!sources.has(href), `${id} enlaza ${href}`)
  }
})
