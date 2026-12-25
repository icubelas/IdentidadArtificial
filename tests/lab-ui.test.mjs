import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
import ts from 'typescript'
import { computeCostTable, estimateTokensFromText, fitsModel, formatUSD } from '../source/lib/lab/cost.ts'
import { cosineSimilarity, labelPlacement, projectTo2D } from '../source/lib/lab/projection.ts'
import { debounce, getTokenRenderLimit, INPUT_DEBOUNCE_MS, MAX_RENDERED_TOKENS, MAX_SENTENCE_CHARS, parseSentences } from '../source/lib/lab/text-processing.ts'

class Element {
  constructor(value = '') { this.value = value; this.textContent = ''; this.hidden = false; this.disabled = false; this.readOnly = false; this.checked = false; this.children = []; this.listeners = {}; this.style = {}; this.dataset = {}; this.classList = { add() {}, remove() {} }; }
  addEventListener(name, fn) { this.listeners[name] = fn }
  async fire(name) { await this.listeners[name]?.() }
  appendChild(child) { this.children.push(child); return child }
  replaceChildren(...children) { this.children = children }
  setAttribute(name, value) { this[name] = value }
  focus() {}
}
function app(file, additions = {}) {
  const elements = new Map()
  const get = id => { if (!elements.has(id)) elements.set(id, new Element()); return elements.get(id) }
  const modes = [new Element('text'), new Element('manual')]
  const document = { getElementById: get, createElement: () => new Element(), createElementNS: () => new Element(), createDocumentFragment: () => new Element(), querySelectorAll: () => modes }
  let code = fs.readFileSync(`source/pages/laboratorio/${file}.astro`, 'utf8').split('<script>')[1].split('</script>')[0]
  code = code.replace(/import\s+[\s\S]*?\sfrom\s+'[^']+'\s*/g, '').replace(/import\('gpt-tokenizer\/encoding\/o200k_base'\)/g, 'loadTokenizer()')
  get('ctx-output-tokens').value = '1000'
  get('ctx-input-tokens').value = '0'
  const ctx = vm.createContext({ document, console: { error() {} }, setTimeout, clearTimeout, location: { origin: 'https://example.test' }, workerUrl: '/worker.js', cosineSimilarity, labelPlacement, projectTo2D, parseSentences, debounce, getTokenRenderLimit, INPUT_DEBOUNCE_MS, MAX_RENDERED_TOKENS, ...additions })
  vm.runInContext(ts.transpile(code, { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext }), ctx)
  return { get, modes }
}

test('tokenizer retries a failed download and tokenizes the latest text', async () => {
  let calls = 0
  const ui = app('tokenizador', { loadTokenizer: async () => { if (++calls === 1) throw Error('offline'); return { encode: t => [...t].map((_, i) => i), decode: () => 'x' } } })
  ui.get('tok-input').value = 'original'
  await ui.get('tok-input').fire('input')
  await new Promise(resolve => setTimeout(resolve, INPUT_DEBOUNCE_MS + 20))
  assert.equal(ui.get('tok-retry').hidden, false)
  assert.equal(ui.get('tok-input').value, 'original')
  ui.get('tok-input').value = 'nuevo'
  await ui.get('tok-retry').fire('click')
  assert.equal(ui.get('tok-count').textContent, '5')
  assert.equal(ui.get('tok-retry').hidden, true)
  await ui.get('tok-clear').fire('click')
  assert.equal(ui.get('tok-count').textContent, '0')
})

test('calculator manual mode wins over a pending text count and includes output in context', async () => {
  let resolve
  const pending = new Promise(r => { resolve = r })
  const ui = app('calculadora-contexto', {
    PRICED_MODELS: [{ name: 'Test model', company: 'Test', contextWindow: 100, inputPerMTok: 1, outputPerMTok: 2 }],
    COMPANY_COLORS: {}, computeCostTable, estimateTokensFromText, fitsModel, formatUSD,
    loadTokenizer: () => pending,
  })
  ui.get('ctx-precise-toggle').checked = true
  ui.get('ctx-text').value = 'texto pendiente'
  const update = ui.get('ctx-text').fire('input')
  await new Promise(resolve => setTimeout(resolve, INPUT_DEBOUNCE_MS + 20))
  await ui.modes[1].fire('change')
  ui.get('ctx-input-tokens').value = '80'
  ui.get('ctx-output-tokens').value = '30'
  await ui.get('ctx-input-tokens').fire('input')
  resolve({ encode: () => [1, 2, 3] })
  await update
  assert.equal(ui.get('ctx-input-tokens').value, '80')
  assert.equal(ui.get('ctx-input-tokens').readOnly, false)
  assert.match(ui.get('ctx-method').textContent, /Modo manual/)
  assert.match(ui.get('ctx-tbody').children[0].innerHTML, /no cabe/)
})

test('tokenizer treats special tokens as text', async () => {
  const real = await import('gpt-tokenizer/encoding/o200k_base')
  const ui = app('tokenizador', { loadTokenizer: async () => real })
  ui.get('tok-input').value = 'hola <|endoftext|>'
  await ui.get('tok-retry').fire('click')
  assert.equal(ui.get('tok-retry').hidden, true)
  assert.ok(Number(ui.get('tok-count').textContent) > 2)
  assert.equal(ui.get('tok-status').textContent, '')
})

test('tokenizer separates encoding errors from download errors and drops old tokens', async () => {
  let fail = false
  const ui = app('tokenizador', { loadTokenizer: async () => ({ encode: () => { if (fail) throw Error('bad'); return [1, 2] }, decode: () => 'x' }) })
  ui.get('tok-input').value = 'uno'
  await ui.get('tok-retry').fire('click')
  assert.equal(ui.get('tok-count').textContent, '2')
  assert.equal(ui.get('tok-output').children.length, 1)
  fail = true
  await ui.get('tok-retry').fire('click')
  assert.equal(ui.get('tok-count').textContent, '—')
  assert.equal(ui.get('tok-output').children.length, 0)
  assert.equal(ui.get('tok-retry').hidden, true)
  assert.match(ui.get('tok-status').textContent, /No se pudo tokenizar/)
})

test('embeddings only downloads after explicit click and preserves input after failure', async () => {
  let downloads = 0
  const ui = app('embeddings', { createEmbedder: async () => { downloads++; throw Error('offline') } })
  ui.get('emb-input').value = 'Una frase\nOtra frase'
  assert.equal(downloads, 0)
  await ui.get('emb-load-btn').fire('click')
  assert.equal(downloads, 1)
  assert.equal(ui.get('emb-input').value, 'Una frase\nOtra frase')
  assert.equal(ui.get('emb-load-btn').disabled, false)
  assert.match(ui.get('emb-load-btn').textContent, /Reintentar/)
})

test('embeddings renders results, rejects long lines and clears results below two sentences', async () => {
  let calls = 0
  const ui = app('embeddings', { createEmbedder: async () => async texts => { calls++; return texts.map((_, i) => [1, i, i * i]) } })
  await ui.get('emb-load-btn').fire('click')
  assert.equal(ui.get('emb-run').disabled, false)
  assert.equal(ui.get('emb-load').hidden, true)
  assert.match(ui.get('emb-status').textContent, /Modelo listo/)

  ui.get('emb-input').value = 'Una\nDos\nTres'
  await ui.get('emb-run').fire('click')
  assert.equal(ui.get('emb-scatter').children.length, 3)
  assert.equal(ui.get('emb-matrix').children.length, 4)

  ui.get('emb-input').value = 'Una'
  await ui.get('emb-input').fire('input')
  assert.equal(ui.get('emb-scatter').children.length, 0)
  assert.equal(ui.get('emb-matrix').children.length, 0)
  assert.match(ui.get('emb-status').textContent, /al menos 2/)

  ui.get('emb-input').value = `Una\n${'x'.repeat(MAX_SENTENCE_CHARS + 1)}`
  await ui.get('emb-run').fire('click')
  assert.match(ui.get('emb-status').textContent, /La frase 2 tiene 301 caracteres/)
  assert.equal(calls, 1)
})
