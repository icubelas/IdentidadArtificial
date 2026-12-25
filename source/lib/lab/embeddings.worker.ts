// Worker de la demo de embeddings: descarga el modelo y calcula los vectores
// fuera del hilo principal, para que la página no se congele.
import { pipeline, env } from '@huggingface/transformers'
import type { EmbeddingsRequest, EmbeddingsResponse } from './embeddings-client'

type Extractor = (texts: string[], options: { pooling: 'mean'; normalize: boolean }) => Promise<{ tolist(): unknown }>
let extractor: Extractor | null = null

const send = (message: EmbeddingsResponse) => self.postMessage(message)

async function load(origin: string) {
  // Use normal same-origin imports and HTTP caching; the library's WASM
  // cache creates blob script URLs that our existing CSP intentionally blocks.
  env.useWasmCache = false
  // Servir el runtime WASM desde el propio dominio: la CSP bloquea cdn.jsdelivr.net
  // (por defecto onnxruntime-web lo descarga de ahí). Copiado en build por scripts/copy-ort-wasm.mjs.
  // URL absolutas: este worker arranca desde un blob y las rutas relativas no se resolverían.
  if (env.backends.onnx.wasm) env.backends.onnx.wasm.wasmPaths = {
    mjs: `${origin}/vendor/ort/ort-wasm-simd-threaded.mjs`,
    wasm: `${origin}/vendor/ort/ort-wasm-simd-threaded.wasm`,
  }
  const fileProgress = new Map<string, { loaded: number; total: number }>()
  // q8: 118 MB. La variante q4 de este modelo pesa 398 MB (la capa de embeddings
  // del vocabulario multilingüe no se cuantiza), así que q8 es la opción ligera real.
  extractor = await pipeline('feature-extraction', 'Xenova/multilingual-e5-small', {
    dtype: 'q8',
    device: 'wasm',
    progress_callback: (info: { status?: string; file?: string; loaded?: number; total?: number }) => {
      if (info.status !== 'progress' || !info.file || !info.total) return
      fileProgress.set(info.file, { loaded: info.loaded ?? 0, total: info.total })
      let loaded = 0
      let total = 0
      for (const f of fileProgress.values()) { loaded += f.loaded; total += f.total }
      send({ type: 'progress', loaded, total })
    },
  }) as unknown as Extractor
}

self.addEventListener('message', async (event: MessageEvent<EmbeddingsRequest>) => {
  const request = event.data
  try {
    if (request.type === 'load') {
      await load(request.origin)
      send({ type: 'ready' })
      return
    }
    if (!extractor) throw new Error('El modelo no está cargado')
    // e5 espera prefijo "query: " en las entradas
    const output = await extractor(request.texts.map(t => `query: ${t}`), { pooling: 'mean', normalize: true })
    send({ type: 'result', vectors: output.tolist() as number[][] })
  } catch (err) {
    send({ type: 'error', message: err instanceof Error ? err.message : String(err) })
  }
})
