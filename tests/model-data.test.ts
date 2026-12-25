// tests/model-data.test.ts — datos de modelos: tarifas, tramos y cronología
import test from 'node:test'
import assert from 'node:assert/strict'
import { PRICED_MODELS, COMPANY_COLORS, oldestUpdate } from '../source/data/model-pricing.ts'
import { AI_MODELS, AXIS_START, AXIS_END, packRows, toDateValue, toPct } from '../source/data/ai-models.ts'
import { computeCost, computeCostTable } from '../source/lib/lab/cost.ts'

const byId = (id: string) => PRICED_MODELS.find(m => m.id === id)!
const near = (actual: number, expected: number) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} ≠ ${expected}`)

test('cada modelo tiene id único, tarifas positivas, color, fuente https y fecha ISO', () => {
  assert.equal(new Set(PRICED_MODELS.map(m => m.id)).size, PRICED_MODELS.length)
  for (const m of PRICED_MODELS) {
    for (const rates of [m, m.longContext, m.peak]) {
      if (rates) assert.ok(rates.inputPerMTok > 0 && rates.outputPerMTok > rates.inputPerMTok, m.id)
    }
    if (m.longContext) assert.ok(m.longContext.fromTokens < m.contextWindow, m.id)
    assert.ok(COMPANY_COLORS[m.company], m.company)
    assert.match(m.sourceUrl, /^https:\/\//)
    assert.match(m.updated, /^\d{4}-\d{2}-\d{2}$/)
  }
})

test('los modelos retirados o no confirmados no vuelven a la tabla', () => {
  for (const id of ['gpt-5.5', 'gpt-5.5-mini', 'gemini-3.5-pro', 'gemini-3.5-flash', 'deepseek-v3', 'llama-4-maverick']) {
    assert.equal(byId(id), undefined)
  }
  assert.equal(AI_MODELS.some(m => m.name === 'Gemini 3.5 Pro'), false)
})

test('oldestUpdate devuelve la fecha más antigua, no la primera', () => {
  const [a, b, c] = PRICED_MODELS
  assert.equal(oldestUpdate([{ ...a, updated: '2026-12-25' }, { ...b, updated: '2026-06-10' }, { ...c, updated: '2026-09-01' }]), '2026-06-10')
})

test('la tarifa larga se aplica a toda la petición al superar el umbral', () => {
  const sol = byId('gpt-6.2-sol')
  const below = computeCost(sol, 272_000, 1_000_000)
  assert.equal(below.tier, 'base')
  near(below.totalCost, 0.272 * 2 + 10)
  const above = computeCost(sol, 272_001, 1_000_000)
  assert.equal(above.tier, 'long')
  near(above.totalCost, 0.272001 * 4 + 15)
})

test('umbrales de cada proveedor: Haiku más de 100K, Grok desde 200K', () => {
  assert.equal(computeCost(byId('claude-haiku-5-5'), 100_000, 0).tier, 'base')
  assert.equal(computeCost(byId('claude-haiku-5-5'), 100_001, 0).tier, 'long')
  assert.equal(computeCost(byId('grok-4.7'), 199_999, 0).tier, 'base')
  assert.equal(computeCost(byId('grok-4.7'), 200_000, 0).tier, 'long')
})

test('la hora punta solo cambia a los modelos con esa tarifa', () => {
  const valley = computeCostTable(PRICED_MODELS, 10_000, 10_000)
  const peak = computeCostTable(PRICED_MODELS, 10_000, 10_000, { peak: true })
  valley.forEach((row, i) => {
    if (row.model.peak) near(peak[i].totalCost, row.totalCost * 2)
    else assert.deepEqual(peak[i], row)
  })
})

test('la cronología cae dentro del eje y la etiqueta coincide con la fecha', () => {
  const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
  for (const m of AI_MODELS) {
    const [month, year] = m.date.split(' ')
    assert.equal(m.dateValue, toDateValue(Number(year), months.indexOf(month) + 1), m.name)
    assert.ok(m.dateValue >= AXIS_START && m.dateValue <= AXIS_END, m.name)
  }
  assert.equal(AI_MODELS.find(m => m.name === 'GPT-5')!.date, 'Ago 2025')
})

test('packRows separa los puntos cercanos y conserva la fila cuando caben', () => {
  assert.deepEqual(packRows([0, 10, 20], 4), [0, 0, 0])
  assert.deepEqual(packRows([0, 0, 2, 5], 4), [0, 1, 2, 0])
  for (const company of new Set(AI_MODELS.map(m => m.company))) {
    const pcts = AI_MODELS.filter(m => m.company === company).map(m => toPct(m.dateValue)).sort((a, b) => a - b)
    const rows = packRows(pcts, 4)
    pcts.forEach((pct, i) => pcts.forEach((other, j) => {
      if (i < j && rows[i] === rows[j]) assert.ok(other - pct >= 4)
    }))
  }
})
