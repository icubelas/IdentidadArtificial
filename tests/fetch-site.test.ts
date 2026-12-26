// tests/fetch-site.test.ts
import test from 'node:test'
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'

// 'cloudflare:workers' solo existe en Workers: se sustituye por un env controlado
const testEnv: { ASSETS?: { fetch(request: Request): Promise<Response> } } = {}
Object.assign(globalThis, { __fetchSiteEnv: testEnv })
registerHooks({
  resolve: (specifier, context, next) => specifier === 'cloudflare:workers'
    ? { url: 'data:text/javascript,export const env = globalThis.__fetchSiteEnv', shortCircuit: true }
    : next(specifier, context),
})
const { GET, isForeignRequest, MAX_RESPONSE_BYTES, readLimitedResponse, validateUrl } = await import('../source/pages/api/fetch-site.ts')

test('validateUrl rechaza null', () => {
  assert.equal(validateUrl(null), null)
})

test('validateUrl rechaza HTTP (no HTTPS)', () => {
  assert.equal(validateUrl('http://example.com'), null)
})

test('validateUrl rechaza string no-URL', () => {
  assert.equal(validateUrl('no-es-una-url'), null)
})

test('validateUrl acepta HTTPS válido', () => {
  const url = validateUrl('https://identidadartificial.com')
  assert.ok(url instanceof URL)
  assert.equal(url?.hostname, 'identidadartificial.com')
})

test('validateUrl acepta HTTPS con path', () => {
  const url = validateUrl('https://example.com/blog/')
  assert.ok(url instanceof URL)
})

test('validateUrl rechaza localhost', () => {
  assert.equal(validateUrl('https://localhost/api'), null)
})

test('validateUrl rechaza IP privada 127.0.0.1', () => {
  assert.equal(validateUrl('https://127.0.0.1/'), null)
})

test('validateUrl rechaza IPv6 loopback con corchetes', () => {
  assert.equal(validateUrl('https://[::1]/'), null)
})

test('validateUrl rechaza IPv6 mapeada a IPv4', () => {
  assert.equal(validateUrl('https://[::ffff:127.0.0.1]/'), null)
})

test('validateUrl rechaza IPv6 compatible con IPv4', () => {
  assert.equal(validateUrl('https://[::7f00:1]/'), null)
  assert.equal(validateUrl('https://[::127.0.0.1]/'), null)
})

test('validateUrl rechaza prefijo NAT64', () => {
  assert.equal(validateUrl('https://[64:ff9b::7f00:1]/'), null)
})

test('validateUrl acepta IPv6 pública', () => {
  assert.ok(validateUrl('https://[2606:4700:4700::1111]/'))
})

test('validateUrl rechaza IP decimal (se normaliza a 127.0.0.1)', () => {
  assert.equal(validateUrl('https://2130706433/'), null)
})

test('validateUrl rechaza IP hexadecimal y octal', () => {
  assert.equal(validateUrl('https://0x7f000001/'), null)
  assert.equal(validateUrl('https://017700000001/'), null)
})

test('validateUrl rechaza rango CGNAT 100.64.0.0/10', () => {
  assert.equal(validateUrl('https://100.64.0.1/'), null)
})

test('validateUrl rechaza subdominios de localhost', () => {
  assert.equal(validateUrl('https://foo.localhost/'), null)
})

test('validateUrl rechaza localhost con punto final', () => {
  assert.equal(validateUrl('https://localhost./'), null)
  assert.equal(validateUrl('https://foo.localhost./'), null)
  assert.ok(validateUrl('https://example.com./') instanceof URL)
})

test('validateUrl rechaza rango 0.0.0.0/8', () => {
  assert.equal(validateUrl('https://0.1.2.3/'), null)
})

test('validateUrl acepta IP pública', () => {
  assert.ok(validateUrl('https://1.1.1.1/') instanceof URL)
})

test('validateUrl acepta 100.x fuera de CGNAT', () => {
  assert.ok(validateUrl('https://100.128.0.1/') instanceof URL)
})

test('readLimitedResponse rechaza cuerpos que superan el límite', async () => {
  const response = new Response('x'.repeat(MAX_RESPONSE_BYTES + 1))
  await assert.rejects(
    readLimitedResponse(response, MAX_RESPONSE_BYTES),
    (error: unknown) => error instanceof Error && error.name === 'ResponseTooLargeError',
  )
})

test('readLimitedResponse conserva cuerpos dentro del límite', async () => {
  const response = await readLimitedResponse(new Response('contenido válido'), MAX_RESPONSE_BYTES)
  assert.equal(await response.text(), 'contenido válido')
})


// These regressions exercise the real handler and response reader. Only the
// external fetch and Cloudflare-native parser are replaced at their boundaries.
async function flushPromises() {
  for (let i = 0; i < 30; i++) await Promise.resolve()
}

function controlledBody(t: test.TestContext, neverFinishCancellation = false) {
  let controller!: ReadableStreamDefaultController<Uint8Array>
  let cancelled = false
  const body = new ReadableStream<Uint8Array>({
    start(value) { controller = value },
    cancel() {
      cancelled = true
      if (neverFinishCancellation) return new Promise<void>(() => {})
    },
  })
  t.after(() => { try { controller.close() } catch { /* already cancelled */ } })
  return { body, controller, wasCancelled: () => cancelled }
}

// Sustituto mínimo de HTMLRewriter: recorre etiquetas y texto en orden y solo
// entiende los selectores que usa la ruta (etiqueta, [atributo="valor"] y listas).
type Handler = { element?(el: { getAttribute(name: string): string | null }): void; text?(chunk: { text: string }): void }
class FakeRewriter {
  handlers: Array<[string, Handler]> = []
  on(selector: string, handler: Handler) {
    for (const part of selector.split(',')) this.handlers.push([part.trim(), handler])
    return this
  }
  transform(value: Response) {
    return { arrayBuffer: async () => {
      let open = ''
      for (const [token, close, tag, attrs] of (await value.text()).matchAll(/<(\/?)([a-z]+)([^>]*)>|[^<]+/g)) {
        if (!tag) {
          for (const [selector, handler] of this.handlers) if (selector === open) handler.text?.({ text: token })
          continue
        }
        open = close ? '' : tag
        if (close) continue
        const getAttribute = (name: string) => attrs.match(new RegExp(`${name}="([^"]*)"`))?.[1] ?? null
        for (const [selector, handler] of this.handlers) {
          const [, name, attr, expected] = selector.match(/^([a-z]+)(?:\[([a-z]+)="([^"]+)"\])?$/) ?? []
          if (name === tag && (!attr || getAttribute(attr) === expected)) handler.element?.({ getAttribute })
        }
      }
    } }
  }
}

const HTML = { headers: { 'content-type': 'text/html; charset=utf-8' } }
let requestId = 0
function routeHarness(t: test.TestContext, response: Response | Error) {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  let signal: AbortSignal | undefined
  t.mock.method(globalThis, 'fetch', async (_input: unknown, init?: RequestInit) => {
    signal = init?.signal ?? undefined
    if (response instanceof Error) throw response
    return response
  })
  const original = Object.getOwnPropertyDescriptor(globalThis, 'HTMLRewriter')
  Object.defineProperty(globalThis, 'HTMLRewriter', {
    configurable: true,
    value: FakeRewriter,
  })
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'HTMLRewriter', original)
    else Reflect.deleteProperty(globalThis, 'HTMLRewriter')
  })
  let settled = false
  const result = Promise.resolve(GET({ request: new Request(
    'https://identidadartificial.com/api/fetch-site?url=https%3A%2F%2Fexample.com%2F',
    { headers: { 'cf-connecting-ip': `test-${++requestId}` } },
  ) } as Parameters<typeof GET>[0])).then(value => { settled = true; return value })
  return { result, isSettled: () => settled, getSignal: () => signal }
}

test('GET aborta un cuerpo detenido a los ocho segundos aunque cancelar no termine', async t => {
  const remote = controlledBody(t, true)
  const route = routeHarness(t, new Response(remote.body))
  await flushPromises()
  t.mock.timers.tick(7999)
  await flushPromises()
  assert.equal(route.isSettled(), false)
  t.mock.timers.tick(1)
  await flushPromises()
  assert.equal(route.isSettled(), true, 'el plazo debe terminar la petición sin esperar cancel()')
  assert.equal((await route.result).status, 408)
  assert.equal(remote.wasCancelled(), true)
  assert.equal(route.getSignal()?.aborted, true)
})

test('GET limita el tiempo total de un cuerpo que entrega fragmentos lentamente', async t => {
  const remote = controlledBody(t)
  const route = routeHarness(t, new Response(remote.body))
  await flushPromises()
  t.mock.timers.tick(4000)
  remote.controller.enqueue(new TextEncoder().encode('<html>'))
  await flushPromises()
  t.mock.timers.tick(3999)
  await flushPromises()
  assert.equal(route.isSettled(), false)
  t.mock.timers.tick(1)
  await flushPromises()
  assert.equal(route.isSettled(), true)
  assert.equal((await route.result).status, 408)
  assert.equal(remote.wasCancelled(), true)
})

test('GET conserva JSON y CORS en éxito y limpia el temporizador', async t => {
  const route = routeHarness(t, new Response('<html><head><title>Ejemplo</title></head></html>', HTML))
  await flushPromises()
  const response = await route.result
  assert.equal(response.status, 200)
  assert.equal(response.headers.get('Access-Control-Allow-Origin'), 'https://identidadartificial.com')
  assert.deepEqual(await response.json(), {
    title: 'Ejemplo', description: '', canonical: 'https://example.com/', lang: 'es', navLinks: [],
  })
  t.mock.timers.tick(16000)
  assert.equal(route.getSignal()?.aborted, false)
})

test('GET cancela cuerpos de redirecciones sin esperar su cancelación', async t => {
  const remote = controlledBody(t, true)
  const route = routeHarness(t, new Response(remote.body, { status: 302 }))
  await flushPromises()
  assert.equal(route.isSettled(), true)
  assert.equal((await route.result).status, 422)
  assert.equal(remote.wasCancelled(), true)
  t.mock.timers.tick(16000)
  assert.equal(route.getSignal()?.aborted, false)
})

test('GET cancela un cuerpo cuyo Content-Length excede el máximo', async t => {
  const remote = controlledBody(t, true)
  const route = routeHarness(t, new Response(remote.body, {
    headers: { 'content-length': String(1_048_577) },
  }))
  await flushPromises()
  assert.equal(route.isSettled(), true)
  assert.equal((await route.result).status, 413)
  assert.equal(remote.wasCancelled(), true)
  t.mock.timers.tick(16000)
  assert.equal(route.getSignal()?.aborted, false)
})

test('GET no espera cancelación remota al superar el tamaño durante la lectura', async t => {
  const remote = controlledBody(t, true)
  const route = routeHarness(t, new Response(remote.body))
  remote.controller.enqueue(new Uint8Array(1_048_577))
  await flushPromises()
  assert.equal(route.isSettled(), true)
  assert.equal((await route.result).status, 413)
  assert.equal(remote.wasCancelled(), true)
})

test('GET conserva 502 y limpia el temporizador tras un error de red', async t => {
  const route = routeHarness(t, new Error('connection failed'))
  assert.equal((await route.result).status, 502)
  t.mock.timers.tick(16000)
  assert.equal(route.getSignal()?.aborted, false)
})

test('readLimitedResponse rechaza inmediatamente una señal ya abortada', async () => {
  const controller = new AbortController()
  controller.abort()
  await assert.rejects(readLimitedResponse(new Response('content'), 1024, controller.signal),
    (error: unknown) => error instanceof Error && error.name === 'AbortError')
})

test('readLimitedResponse retira el listener de aborto al terminar', async t => {
  const controller = new AbortController()
  const remove = t.mock.method(controller.signal, 'removeEventListener')
  const response = await readLimitedResponse(new Response('content'), 1024, controller.signal)
  assert.equal(await response.text(), 'content')
  assert.ok(remove.mock.calls.some(call => call.arguments[0] === 'abort'))
  controller.abort()
})

async function getError(t: test.TestContext, response: Response, status: number, pattern: RegExp) {
  const result = await routeHarness(t, response).result
  assert.equal(result.status, status)
  assert.match((await result.json() as { error: string }).error, pattern)
}

test('GET rechaza respuestas remotas de error y cancela el cuerpo', async t => {
  const remote = controlledBody(t, true)
  await getError(t, new Response(remote.body, { status: 404, ...HTML }), 422, /HTTP 404/)
  assert.equal(remote.wasCancelled(), true)
})

test('GET rechaza contenido que no es HTML', async t => {
  await getError(t, new Response('{}', { headers: { 'content-type': 'application/json' } }), 422, /HTML/)
})

test('GET rechaza páginas sin título y no toma el de un SVG', async t => {
  await getError(t, new Response('<html><body><svg><title>Icono</title></svg></body></html>', HTML), 422, /título/)
})

test('GET usa solo el primer título de la cabecera', async t => {
  const html = '<html lang="es"><head><meta property="og:title" content="Otro"><title>\n Wikipedia </title></head><body><svg><title>Wikimedia Foundation</title></svg></body></html>'
  const response = await routeHarness(t, new Response(html, HTML)).result
  assert.equal((await response.json() as { title: string }).title, 'Wikipedia')
})

test('GET recurre a og:title si falta el título', async t => {
  const response = await routeHarness(t, new Response('<html><head><meta property="og:title" content="Social"></head></html>', HTML)).result
  assert.equal((await response.json() as { title: string }).title, 'Social')
})

test('isForeignRequest solo admite la propia web o la ausencia de cabeceras', () => {
  const foreign = (headers: Record<string, string>) =>
    isForeignRequest(new Request('https://identidadartificial.com/api/fetch-site', { headers }))
  assert.equal(foreign({}), false)
  assert.equal(foreign({ 'sec-fetch-site': 'same-origin' }), false)
  assert.equal(foreign({ 'sec-fetch-site': 'none' }), false)
  assert.equal(foreign({ origin: 'https://identidadartificial.com' }), false)
  assert.equal(foreign({ 'sec-fetch-site': 'cross-site' }), true)
  assert.equal(foreign({ origin: 'https://otra.example' }), true)
  assert.equal(foreign({ origin: 'null' }), true)
})

test('GET responde 403 a otro sitio sin llegar a la red', async t => {
  const fetchMock = t.mock.method(globalThis, 'fetch', async () => new Response('x'))
  const response = await GET({ request: new Request(
    'https://identidadartificial.com/api/fetch-site?url=https%3A%2F%2Fexample.com%2F',
    { headers: { 'sec-fetch-site': 'cross-site' } },
  ) } as Parameters<typeof GET>[0])
  assert.equal(response.status, 403)
  assert.equal(fetchMock.mock.callCount(), 0)
})

test('GET lee el dominio propio de los assets y el resto de la red', async t => {
  const fetchMock = t.mock.method(globalThis, 'fetch', async () => new Response('x', { status: 404 }))
  const paths: string[] = []
  testEnv.ASSETS = { async fetch(request) { paths.push(new URL(request.url).pathname); return new Response('x', { status: 404 }) } }
  t.after(() => { delete testEnv.ASSETS })
  const get = (url: string) => GET({ request: new Request(
    `https://identidadartificial.com/api/fetch-site?url=${encodeURIComponent(url)}`,
  ) } as Parameters<typeof GET>[0])

  assert.equal((await get('https://identidadartificial.com/laboratorio/')).status, 422)
  assert.deepEqual(paths, ['/laboratorio/'])
  assert.equal(fetchMock.mock.callCount(), 0)

  await get('https://identidadartificial.com.example.com/')
  assert.equal(paths.length, 1)
  assert.equal(fetchMock.mock.callCount(), 1)
})
