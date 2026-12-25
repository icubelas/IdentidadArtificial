// Lógica pura de la calculadora de contexto/costes.
// La estimación chars/4 es una aproximación (cada modelo tokeniza distinto);
// la UI lo indica y permite activar el tokenizador real (gpt-tokenizer) como referencia.

import type { PricedModel, TokenRates } from '../../data/model-pricing'

export const CHARS_PER_TOKEN = 4

export function estimateTokensFromText(text: string): number {
  if (text.length === 0) return 0
  return Math.max(1, Math.round(text.length / CHARS_PER_TOKEN))
}

export type RateTier = 'base' | 'long' | 'peak'

export interface CostOptions {
  peak?: boolean
}

// Tarifa aplicable a toda la petición según sus tokens de entrada y el horario.
export function selectRates(model: PricedModel, inputTokens: number, options: CostOptions = {}): { tier: RateTier; rates: TokenRates } {
  if (model.longContext && inputTokens >= model.longContext.fromTokens) return { tier: 'long', rates: model.longContext }
  if (model.peak && options.peak) return { tier: 'peak', rates: model.peak }
  return { tier: 'base', rates: model }
}

// Entrada y salida comparten la ventana; algunos modelos limitan además la entrada.
export function fitsModel(model: PricedModel, inputTokens: number, outputTokens = 0): boolean {
  return inputTokens + outputTokens <= model.contextWindow && inputTokens <= (model.maxInputTokens ?? Infinity)
}

export interface ModelCost {
  model: PricedModel
  tier: RateTier
  inputCost: number
  outputCost: number
  totalCost: number
  contextPct: number
  fitsInContext: boolean
}

export function computeCost(model: PricedModel, inputTokens: number, outputTokens: number, options: CostOptions = {}): ModelCost {
  const { tier, rates } = selectRates(model, inputTokens, options)
  const inputCost = (inputTokens / 1_000_000) * rates.inputPerMTok
  const outputCost = (outputTokens / 1_000_000) * rates.outputPerMTok
  return {
    model,
    tier,
    inputCost,
    outputCost,
    totalCost: inputCost + outputCost,
    contextPct: (inputTokens / model.contextWindow) * 100,
    fitsInContext: fitsModel(model, inputTokens),
  }
}

export function computeCostTable(models: PricedModel[], inputTokens: number, outputTokens: number, options: CostOptions = {}): ModelCost[] {
  return models.map(m => computeCost(m, inputTokens, outputTokens, options))
}

// Formato compacto en es-ES: coste en USD con precisión adaptada a la magnitud
export function formatUSD(value: number): string {
  if (value === 0) return '$0'
  if (value < 0.0001) return '<$0.0001'
  const decimals = value < 0.01 ? 4 : value < 1 ? 3 : 2
  return `$${value.toFixed(decimals)}`
}
