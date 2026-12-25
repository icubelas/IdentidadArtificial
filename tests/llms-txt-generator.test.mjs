import test from 'node:test'
import assert from 'node:assert/strict'
import { buildLlmsTxt } from '../source/lib/lab/llms-txt.ts'

const input = { name: 'Mi web', canonical: 'https://example.com/', description: 'Línea uno\nlínea dos', author: 'Ana', lang: 'es', paths: ['/', '/blog/'] }

test('genera un solo H1, resumen, Base URL y H2 solo para enlaces', () => {
  assert.equal(buildLlmsTxt(input), `# Mi web

> Línea uno línea dos

Base URL: https://example.com/

- Autor: Ana
- Idioma: es

El contenido de este sitio puede ser indexado por sistemas de IA para responder preguntas, siempre que se cite la fuente.

## Páginas principales

- [/](https://example.com/)
- [/blog/](https://example.com/blog/)
`)
})

test('omite los bloques vacíos y las URL no válidas', () => {
  const out = buildLlmsTxt({ name: '', canonical: 'no es una url', description: '', author: '', lang: '', paths: ['/blog/'] })
  assert.match(out, /^# Mi sitio\n\nEl contenido/)
  assert.doesNotMatch(out, /Base URL|^>/m)
  assert.match(out, /- \[\/blog\/\]\(\/blog\/\)/)
})
