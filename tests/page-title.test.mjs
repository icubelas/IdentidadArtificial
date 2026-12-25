import test from 'node:test'
import assert from 'node:assert/strict'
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
