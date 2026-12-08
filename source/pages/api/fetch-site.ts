import type { APIRoute } from 'astro'

export const prerender = false

export const MAX_RESPONSE_BYTES = 1_048_576

export function validateUrl(raw: string | null): URL | null {
  if (!raw) return null
  try {
    const url = new URL(raw)
    if (url.protocol !== 'https:') return null
    // IPv6 literals come bracketed in URL.hostname ([::1]) — strip before matching
    const hostname = url.hostname.replace(/^\[|\]$/g, '')
    const blocked = /^(localhost$|.*\.localhost$|127\.|0\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.|::1$|::ffff:|::$|fc[0-9a-f]{2}:|fd[0-9a-f]{2}:|fe80:|::[0-9a-f]{1,4}:[0-9a-f]{1,4}$|64:ff9b:)/i
    if (blocked.test(hostname)) return null
    return url
  } catch {
    return null
  }
}

interface SiteData {
  title: string
  description: string
  canonical: string
  lang: string
  navLinks: string[]
}

const CORS = {
  'Access-Control-Allow-Origin': 'https://identidadartificial.com',
  'Content-Type': 'application/json',
}

function cancelBody(body: ReadableStream<Uint8Array> | null) {
  // Cancellation may itself remain pending on an uncooperative remote stream.
  if (body) void body.cancel().catch(() => {})
}

export async function readLimitedResponse(
  response: Response,
  maxBytes: number,
  signal?: AbortSignal,
): Promise<Response> {
  if (signal?.aborted) {
    cancelBody(response.body)
    throw new DOMException('Remote download aborted', 'AbortError')
  }

  const contentLength = Number(response.headers.get('content-length'))
  if (Number.isFinite(contentLength) && contentLength > maxBytes) {
    cancelBody(response.body)
    throw new ResponseTooLargeError()
  }

  if (!response.body) return new Response(null, { headers: response.headers, status: response.status })

  const reader = response.body.getReader()
  const chunks: Uint8Array[] = []
  let total = 0
  let rejectAbort: ((error: DOMException) => void) | undefined
  const aborted = signal ? new Promise<never>((_, reject) => { rejectAbort = reject }) : undefined
  const onAbort = () => {
    const error = new DOMException('Remote download aborted', 'AbortError')
    rejectAbort?.(error)
    void reader.cancel(error).catch(() => {})
  }
  signal?.addEventListener('abort', onAbort, { once: true })

  async function readBody() {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      total += value.byteLength
      if (total > maxBytes) throw new ResponseTooLargeError()
      chunks.push(value)
    }
  }

  try {
    // Race the whole read, rather than accumulating a pending abort listener
    // for every chunk. Reject before cancellation so its completion cannot stall us.
    if (aborted) await Promise.race([readBody(), aborted])
    else await readBody()
  } catch (error) {
    void reader.cancel(error).catch(() => {})
    throw error
  } finally {
    signal?.removeEventListener('abort', onAbort)
    reader.releaseLock()
  }

  const body = new Uint8Array(total)
  let offset = 0
  for (const chunk of chunks) {
    body.set(chunk, offset)
    offset += chunk.byteLength
  }

  const headers = new Headers(response.headers)
  headers.delete('content-length')
  headers.delete('content-encoding')
  return new Response(body, { headers, status: response.status })
}

class ResponseTooLargeError extends Error {
  constructor() {
    super('Remote response exceeds the maximum allowed size')
    this.name = 'ResponseTooLargeError'
  }
}

export const OPTIONS: APIRoute = () =>
  new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': 'https://identidadartificial.com',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  })

const rateLimitMap = new Map<string, { count: number; resetAt: number }>()

export const GET: APIRoute = async ({ request }) => {
  const ip = request.headers.get('cf-connecting-ip') ?? 'unknown'
  const now = Date.now()
  let entry = rateLimitMap.get(ip)
  if (!entry || now >= entry.resetAt) {
    entry = { count: 0, resetAt: now + 60000 }
    rateLimitMap.set(ip, entry)
  }
  if (entry.count >= 10) {
    return new Response(JSON.stringify({ error: 'Too Many Requests' }), {
      status: 429,
      headers: { ...CORS, 'Retry-After': String(Math.ceil((entry.resetAt - now) / 1000)) },
    })
  }
  entry.count++
  if (rateLimitMap.size > 10000) {
    for (const [key, e] of rateLimitMap) {
      if (now >= e.resetAt) rateLimitMap.delete(key)
    }
  }

  const rawUrl = new URL(request.url).searchParams.get('url')

  const url = validateUrl(rawUrl)
  if (!url) {
    return new Response(JSON.stringify({ error: 'URL inválida o no HTTPS' }), {
      status: 400,
      headers: CORS,
    })
  }

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 8000)

  try {
    const response = await fetch(url.href, {
      signal: controller.signal,
      redirect: 'manual',
      headers: { 'User-Agent': 'IdentidadArtificial-Bot/1.0', Accept: 'text/html' },
    })
    if (response.status >= 300 && response.status < 400) {
      cancelBody(response.body)
      return new Response(JSON.stringify({ error: 'Redirects no permitidos' }), { status: 422, headers: CORS })
    }

    const data: SiteData = { title: '', description: '', canonical: url.href, lang: 'es', navLinks: [] }

    const limitedResponse = await readLimitedResponse(response, MAX_RESPONSE_BYTES, controller.signal)

    // @ts-ignore — HTMLRewriter is a Cloudflare Workers native API
    const rewriter = new HTMLRewriter()
      .on('title', { text(chunk: { text: string }) { if (chunk.text) data.title += chunk.text } })
      .on('meta[name="description"]', { element(el: { getAttribute(n: string): string | null }) { data.description = el.getAttribute('content') ?? '' } })
      .on('meta[property="og:title"]', { element(el: { getAttribute(n: string): string | null }) { if (!data.title) data.title = el.getAttribute('content') ?? '' } })
      .on('meta[property="og:description"]', { element(el: { getAttribute(n: string): string | null }) { if (!data.description) data.description = el.getAttribute('content') ?? '' } })
      .on('link[rel="canonical"]', { element(el: { getAttribute(n: string): string | null }) { data.canonical = el.getAttribute('href') ?? url.href } })
      .on('html', { element(el: { getAttribute(n: string): string | null }) { data.lang = el.getAttribute('lang') ?? 'es' } })
      .on('nav a[href]', {
        element(el: { getAttribute(n: string): string | null }) {
          if (data.navLinks.length >= 10) return
          const href = el.getAttribute('href') ?? ''
          if (!href || href.startsWith('#')) return
          try {
            const abs = new URL(href, url.href)
            if (abs.hostname === url.hostname) {
              const path = abs.pathname
              if (!data.navLinks.includes(path)) data.navLinks.push(path)
            }
          } catch { /* href malformado */ }
        },
      })

    await rewriter.transform(limitedResponse).arrayBuffer()
    return new Response(JSON.stringify(data), { status: 200, headers: CORS })
  } catch (err) {
    if (err instanceof ResponseTooLargeError) {
      return new Response(JSON.stringify({ error: 'La respuesta supera el límite de 1 MiB' }), { status: 413, headers: CORS })
    }
    if (err instanceof Error && err.name === 'AbortError') {
      return new Response(JSON.stringify({ error: 'Timeout: el sitio tardó más de 8 segundos' }), { status: 408, headers: CORS })
    }
    return new Response(JSON.stringify({ error: 'No se pudo acceder al sitio' }), { status: 502, headers: CORS })
  } finally {
    clearTimeout(timeout)
  }
}
