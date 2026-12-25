import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import ts from 'typescript'

import {
  buildKnowledgeMap,
  extractEntities,
} from '../scripts/generate-knowledge-map.mjs'
import {
  buildEditorialRadar,
} from '../scripts/generate-editorial-radar.mjs'

const posts = [
  {
    slug: 'que-es-rag',
    title: 'RAG: generación aumentada por recuperación',
    description: 'Cómo funciona RAG con embeddings y bases vectoriales.',
    category: 'Arquitectura',
    tags: ['rag', 'llm', 'embeddings'],
    body: 'RAG conecta un modelo de lenguaje con una base vectorial. Los embeddings permiten recuperar contexto relevante antes de responder.',
    generatedBy: 'claude-sonnet-4-6',
    humanReviewed: true,
  },
  {
    slug: 'agentes-ia',
    title: 'Qué son los agentes de IA',
    description: 'Sistemas que planifican y usan herramientas.',
    category: 'Inteligencia Artificial',
    tags: ['agentes', 'llm', 'herramientas'],
    body: 'Un agente observa, planifica, usa herramientas y repite el ciclo hasta completar un objetivo.',
    generatedBy: 'gpt-5-codex',
    humanReviewed: false,
  },
]

test('extractEntities normalizes known AI concepts and companies from post text', () => {
  const entities = extractEntities(`${posts[0].title} ${posts[0].body}`, posts[0].tags)

  assert.deepEqual(entities.slice(0, 4), ['rag', 'llm', 'embeddings', 'vector-database'])
})

test('buildKnowledgeMap creates article, concept and category nodes with weighted links', () => {
  const map = buildKnowledgeMap(posts)

  assert.ok(map.nodes.some(node => node.id === 'post:que-es-rag' && node.type === 'post'))
  assert.ok(map.nodes.some(node => node.id === 'concept:rag' && node.type === 'concept'))
  assert.ok(map.nodes.some(node => node.id === 'category:arquitectura' && node.type === 'category'))
  assert.ok(map.links.some(link => link.source === 'post:que-es-rag' && link.target === 'concept:rag' && link.weight >= 3))
  assert.ok(map.relatedByPost['que-es-rag'].some(item => item.slug === 'agentes-ia'))
})

test('buildEditorialRadar proposes visible topic gaps from missing core concepts', () => {
  const radar = buildEditorialRadar(posts)

  assert.ok(radar.generatedAt)
  assert.ok(radar.topics.length >= 3)
  assert.ok(radar.topics.some(topic => topic.topic.includes('evaluación')))
  assert.ok(radar.signals.some(signal => signal.label === 'Cobertura actual'))
})

function dossierLevels(props) {
  const source = readFileSync('source/components/GenerationDossier.astro', 'utf8').split('---')[1]
  const run = new Function('Astro', `${ts.transpile(source, { target: ts.ScriptTarget.ES2022 })}\nreturn { sourceQuality, confidenceLevel }`)
  return run({ props: { generatedAt: new Date('2026-12-25'), ...props } })
}

test('the dossier never shows Alta without human review', () => {
  const declared = { sourceQuality: 'Alta', confidenceLevel: 'Alta' }
  assert.deepEqual(dossierLevels({ humanReviewed: false, ...declared }), { sourceQuality: 'Media', confidenceLevel: 'Media' })
  assert.deepEqual(dossierLevels({ humanReviewed: true, ...declared }), declared)
  assert.deepEqual(dossierLevels({ humanReviewed: false, sourceQuality: 'Baja' }), { sourceQuality: 'Baja', confidenceLevel: 'Baja' })
})
