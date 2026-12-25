import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import matter from 'gray-matter'
import { BLOG_CATEGORIES, CATEGORY_EDITORIAL, TAG_EDITORIAL, getTagDescription, getTagName } from '../source/lib/categories'
import { getEligibleTags } from '../source/lib/content-policy.mjs'
import { SITE } from '../source/config'

test('every category selects real posts from its own corpus', () => {
  for (const category of BLOG_CATEGORIES) {
    const editorial = CATEGORY_EDITORIAL[category]
    assert.ok(editorial.introduction.length >= 100 && editorial.introduction.length <= 160, category)
    assert.ok(editorial.featuredSlugs.length > 0)
    for (const slug of editorial.featuredSlugs) {
      const { data } = matter(readFileSync(`source/content/blog/${slug}.mdx`, 'utf8'))
      assert.equal(data.category, category)
    }
  }
})

test('the site description fits in search results', () => {
  assert.ok(SITE.description.length >= 100 && SITE.description.length <= 160)
})

test('tag names restore brands, acronyms and accents', () => {
  assert.equal(getTagName('gpt-5-6'), 'GPT-5.6')
  assert.equal(getTagName('agentes-ia'), 'Agentes de IA')
  assert.equal(getTagName('automatizacion'), 'Automatización')
  assert.equal(getTagName('optimizacion-web'), 'Optimización web')
  assert.equal(getTagName('sin-mapa'), 'Sin mapa')
})

test('every tag page gets a distinct description of 100-160 characters', () => {
  const directory = 'source/content/blog'
  const posts = readdirSync(directory).filter(file => file.endsWith('.mdx')).map(file => ({
    id: file.replace(/\.mdx$/, ''),
    data: matter(readFileSync(`${directory}/${file}`, 'utf8')).data,
  }))
  const tags = new Set([...Object.keys(TAG_EDITORIAL), ...getEligibleTags(posts) as Set<string>, 'gemini'])
  const topics = new Set<string>()
  for (const tag of tags) {
    for (const count of [2, 10, 100]) {
      const { length } = getTagDescription(tag, count)
      assert.ok(length >= 100 && length <= 160, `${tag}: ${length}`)
    }
    assert.match(getTagDescription(tag, 7), /^7 artículos/)
    topics.add(getTagDescription(tag, 7))
  }
  assert.equal(topics.size, tags.size)
})
