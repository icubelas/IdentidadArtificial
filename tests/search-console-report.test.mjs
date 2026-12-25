import test from 'node:test'
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'

// 'cloudflare:workers' solo existe en Workers: se sustituye por un env controlado
globalThis.__testEnv = { METRICS_ACCESS_TOKEN: 'token-de-prueba' }
registerHooks({
  resolve: (specifier, context, next) => specifier === 'cloudflare:workers'
    ? { url: 'data:text/javascript,export const env = globalThis.__testEnv', shortCircuit: true }
    : next(specifier, context),
})
const { GET } = await import('../source/pages/api/search-console/report.json.ts')
const env = globalThis.__testEnv
const call = () => GET({ request: new Request('https://example.test/api/search-console/report.json', { headers: { authorization: 'Bearer token-de-prueba' } }) })

test('las variables ausentes se registran, pero no se envían al cliente', async t => {
  const log = t.mock.method(console, 'error', () => {})
  const response = await call()
  assert.equal(response.status, 500)
  assert.deepEqual(Object.keys(await response.json()), ['error'])
  assert.match(log.mock.calls[0].arguments.join(' '), /GOOGLE_SEARCH_CONSOLE_CLIENT_ID/)
})

test('el error de Google se registra sin secretos y el cliente recibe uno genérico', async t => {
  Object.assign(env, {
    GOOGLE_SEARCH_CONSOLE_CLIENT_ID: 'id-secreto',
    GOOGLE_SEARCH_CONSOLE_CLIENT_SECRET: 'clave-secreta',
    GOOGLE_SEARCH_CONSOLE_REFRESH_TOKEN: 'refresco-secreto',
    GOOGLE_SEARCH_CONSOLE_SITE_URL: 'sc-domain:example.test',
  })
  const log = t.mock.method(console, 'error', () => {})
  t.mock.method(globalThis, 'fetch', async url => String(url).includes('oauth2')
    ? Response.json({ access_token: 'acceso-secreto' })
    : new Response('detalle interno de Google', { status: 403 }))
  const response = await call()
  assert.equal(response.status, 502)
  assert.doesNotMatch(await response.text(), /detalle|403/)
  const logged = log.mock.calls[0].arguments.join(' ')
  assert.match(logged, /403 detalle interno/)
  assert.doesNotMatch(logged, /secret/)
})
