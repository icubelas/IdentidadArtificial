// Lado de la página de la demo de embeddings: arranca el worker y convierte sus mensajes en promesas.

export type EmbeddingsRequest =
  | { type: 'load'; origin: string }
  | { type: 'embed'; texts: string[] }

export type EmbeddingsResponse =
  | { type: 'progress'; loaded: number; total: number }
  | { type: 'ready' }
  | { type: 'result'; vectors: number[][] }
  | { type: 'error'; message: string }

export type Embedder = (texts: string[]) => Promise<number[][]>

type WorkerLike = Pick<Worker, 'postMessage' | 'addEventListener' | 'terminate'>

// Un worker cargado por URL recibe la CSP de su propio fichero (/_astro/*, la global),
// que bloquea WASM y Hugging Face. Uno creado desde un blob hereda la CSP de la página
// de embeddings, que sí los permite (worker-src 'self' blob:).
function startWorker(workerUrl: string): WorkerLike {
  const source = `import ${JSON.stringify(new URL(workerUrl, location.href).href)}`
  const blobUrl = URL.createObjectURL(new Blob([source], { type: 'text/javascript' }))
  return new Worker(blobUrl, { type: 'module' })
}

// Carga el modelo y devuelve la función de cálculo. Admite una petición a la vez.
export async function createEmbedder(
  workerUrl: string,
  origin: string,
  onProgress: (loaded: number, total: number) => void,
  start: (url: string) => WorkerLike = startWorker,
): Promise<Embedder> {
  const worker = start(workerUrl)
  let pending: { resolve: (vectors: number[][]) => void; reject: (error: Error) => void } | null = null

  const settle = (error: Error | null, vectors: number[][] = []) => {
    const current = pending
    pending = null
    if (error) current?.reject(error)
    else current?.resolve(vectors)
  }

  worker.addEventListener('message', (event) => {
    const message = (event as MessageEvent<EmbeddingsResponse>).data
    if (message.type === 'progress') onProgress(message.loaded, message.total)
    else if (message.type === 'error') settle(new Error(message.message))
    else settle(null, message.type === 'result' ? message.vectors : [])
  })
  worker.addEventListener('error', (event) => {
    settle(new Error((event as ErrorEvent).message || 'El worker de embeddings ha fallado'))
  })

  const request = (message: EmbeddingsRequest) => new Promise<number[][]>((resolve, reject) => {
    if (pending) { reject(new Error('Ya hay un cálculo en curso')); return }
    pending = { resolve, reject }
    worker.postMessage(message)
  })

  try {
    await request({ type: 'load', origin })
  } catch (error) {
    worker.terminate()
    throw error
  }
  return texts => request({ type: 'embed', texts })
}
