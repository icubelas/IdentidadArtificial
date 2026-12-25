import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
import ts from 'typescript'
import { createEmbedder } from '../source/lib/lab/embeddings-client.ts'
import { labelPlacement } from '../source/lib/lab/projection.ts'
import { chartLayout } from '../source/lib/lab/sampling.ts'
import { MAX_SENTENCE_CHARS, MAX_SENTENCES, parseSentences } from '../source/lib/lab/text-processing.ts'

class FakeWorker extends EventTarget {
  sent = []
  terminated = false
  constructor(reply) { super(); this.reply = reply }
  postMessage(message) { this.sent.push(message); queueMicrotask(() => this.reply(message, this)) }
  terminate() { this.terminated = true }
  emit(data) { this.dispatchEvent(new MessageEvent('message', { data })) }
}

test('el cliente carga el modelo, informa del progreso y devuelve los vectores', async () => {
  const worker = new FakeWorker((message, w) => {
    if (message.type === 'load') { w.emit({ type: 'progress', loaded: 5, total: 10 }); w.emit({ type: 'ready' }) }
    else w.emit({ type: 'result', vectors: message.texts.map(() => [1, 0]) })
  })
  const progress = []
  const embed = await createEmbedder('/w.js', 'https://example.test', (...args) => progress.push(args), () => worker)
  assert.deepEqual(worker.sent[0], { type: 'load', origin: 'https://example.test' })
  assert.deepEqual(progress, [[5, 10]])
  assert.deepEqual(await embed(['a', 'b']), [[1, 0], [1, 0]])
})

test('el cliente cierra el worker si la carga falla, por mensaje o por error del script', async () => {
  const byMessage = new FakeWorker((_, w) => w.emit({ type: 'error', message: 'offline' }))
  await assert.rejects(createEmbedder('/w.js', '', () => {}, () => byMessage), /offline/)
  assert.equal(byMessage.terminated, true)
  const byEvent = new FakeWorker((_, w) => w.dispatchEvent(new Event('error')))
  await assert.rejects(createEmbedder('/w.js', '', () => {}, () => byEvent), /worker/)
  assert.equal(byEvent.terminated, true)
})

test('un error de cálculo se puede reintentar con el mismo worker', async () => {
  let fail = true
  const worker = new FakeWorker((message, w) => {
    if (message.type === 'load') w.emit({ type: 'ready' })
    else if (fail) { fail = false; w.emit({ type: 'error', message: 'cálculo' }) }
    else w.emit({ type: 'result', vectors: [[1]] })
  })
  const embed = await createEmbedder('/w.js', '', () => {}, () => worker)
  await assert.rejects(embed(['a']), /cálculo/)
  assert.deepEqual(await embed(['a']), [[1]])
})

test('el worker configura el runtime WASM propio, sin caché de blobs, antes de cargar el modelo', async () => {
  const runtime = { useWasmCache: true, backends: { onnx: { wasm: {} } } }
  const sent = []
  let handler
  let seen
  const code = fs.readFileSync('source/lib/lab/embeddings.worker.ts', 'utf8').replace(/^import .*$/gm, '')
  vm.runInContext(ts.transpile(code, { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext }), vm.createContext({
    env: runtime,
    pipeline: async () => {
      if (runtime.useWasmCache) throw Error('blob module imports blocked by script CSP')
      return async texts => { seen = texts; return { tolist: () => [[1]] } }
    },
    self: { postMessage: message => sent.push(message), addEventListener: (_, fn) => { handler = fn } },
  }))
  await handler({ data: { type: 'embed', texts: ['a'] } })
  assert.equal(sent.pop().type, 'error')
  await handler({ data: { type: 'load', origin: 'https://example.test' } })
  assert.equal(sent.pop().type, 'ready')
  assert.equal(runtime.backends.onnx.wasm.wasmPaths.wasm, 'https://example.test/vendor/ort/ort-wasm-simd-threaded.wasm')
  await handler({ data: { type: 'embed', texts: ['hola'] } })
  assert.equal(seen[0], 'query: hola')
  assert.equal(sent.pop().type, 'result')
})

test('la CSP de embeddings permite el worker desde blob', () => {
  for (const file of ['source/middleware.ts', 'public/_headers']) {
    assert.match(fs.readFileSync(file, 'utf8'), /'wasm-unsafe-eval'.*worker-src 'self' blob:/)
  }
})

test('parseSentences valida número y longitud sin recortar', () => {
  assert.match(parseSentences('').error, /al menos 2/)
  assert.match(parseSentences('una\n\n  ').error, /al menos 2/)
  assert.deepEqual(parseSentences(' una \n\ndos'), { sentences: ['una', 'dos'], error: null })
  assert.match(parseSentences(Array(MAX_SENTENCES + 1).fill('x').join('\n')).error, /como máximo 12/)
  assert.equal(parseSentences(`a\n${'x'.repeat(MAX_SENTENCE_CHARS)}`).error, null)
  assert.match(parseSentences(`a\n${'x'.repeat(MAX_SENTENCE_CHARS + 1)}`).error, /La frase 2 tiene 301/)
})

test('las etiquetas del mapa crecen hacia dentro', () => {
  assert.deepEqual(labelPlacement(50, 560), { x: 61, anchor: 'start' })
  assert.deepEqual(labelPlacement(510, 560), { x: 499, anchor: 'end' })
})

test('el gráfico de sampling cabe en su viewBox y se estrecha en móvil', () => {
  for (const narrow of [true, false]) {
    const { width, labelWidth, barMax } = chartLayout(narrow)
    assert.ok(barMax > 0 && labelWidth + barMax < width)
  }
  assert.equal(chartLayout(true).width, 320)
})
