// Precios y ventanas de contexto de modelos actuales para la calculadora del laboratorio.
// Separado de ai-models.ts (timeline histórico): aquí solo modelos en servicio con precio público.
// Precios en USD por millón de tokens. Revisar `updated` antes de fiarse de las cifras.

export interface TokenRates {
  inputPerMTok: number
  outputPerMTok: number
}

// inputPerMTok/outputPerMTok son la tarifa base: petición corta y, si hay punta/valle, hora valle.
export interface PricedModel extends TokenRates {
  id: string
  name: string
  company: string
  contextWindow: number
  // Solo si el proveedor limita la entrada por debajo de la ventana total
  maxInputTokens?: number
  // Tarifa de contexto largo. En los proveedores incluidos se aplica a toda la petición
  // (entrada y salida), no solo al exceso, desde `fromTokens` tokens de entrada.
  longContext?: TokenRates & { fromTokens: number }
  // Tarifa de hora punta.
  peak?: TokenRates
  sourceUrl: string
  updated: string
}

// Fecha de revisión más antigua de la tabla: la única que vale para todas las filas.
export function oldestUpdate(models: PricedModel[]): string {
  return models.map(m => m.updated).sort()[0]
}

// Colores por empresa, alineados con los usados en ai-models.ts (timeline)
export const COMPANY_COLORS: Record<string, string> = {
  OpenAI: '#10A37F',
  Anthropic: '#CC785C',
  Google: '#8AB4F8',
  Meta: '#4A94F5',
  DeepSeek: '#5B8DEF',
  'SpaceXSI (xAI)': '#9BA3AF',
}

export const PRICED_MODELS: PricedModel[] = [
  {
    id: 'claude-fable-5-2',
    name: 'Claude Fable 5.2',
    company: 'Anthropic',
    contextWindow: 1_000_000,
    inputPerMTok: 8,
    outputPerMTok: 40,
    sourceUrl: 'https://platform.claude.com/docs/en/about-claude/pricing',
    updated: '2026-12-25',
  },
  {
    id: 'claude-opus-5-6',
    name: 'Claude Opus 5.6',
    company: 'Anthropic',
    contextWindow: 1_000_000,
    inputPerMTok: 4,
    outputPerMTok: 20,
    sourceUrl: 'https://platform.claude.com/docs/en/about-claude/pricing',
    updated: '2026-12-25',
  },
  {
    id: 'claude-sonnet-5-6',
    name: 'Claude Sonnet 5.6',
    company: 'Anthropic',
    contextWindow: 1_000_000,
    inputPerMTok: 2,
    outputPerMTok: 10,
    sourceUrl: 'https://platform.claude.com/docs/en/about-claude/pricing',
    updated: '2026-12-25',
  },
  {
    id: 'claude-haiku-5-5',
    name: 'Claude Haiku 5.5',
    company: 'Anthropic',
    contextWindow: 1_000_000,
    inputPerMTok: 0.1,
    outputPerMTok: 0.5,
    longContext: { fromTokens: 100_001, inputPerMTok: 0.5, outputPerMTok: 2.5 },
    sourceUrl: 'https://platform.claude.com/docs/en/about-claude/pricing',
    updated: '2026-12-25',
  },
  {
    id: 'gpt-6.3-astra',
    name: 'GPT-6.3 Astra',
    company: 'OpenAI',
    contextWindow: 1_050_000,
    maxInputTokens: 922_000,
    inputPerMTok: 8,
    outputPerMTok: 40,
    longContext: { fromTokens: 272_001, inputPerMTok: 16, outputPerMTok: 60 },
    sourceUrl: 'https://developers.openai.com/api/docs/models/gpt-6.3-astra',
    updated: '2026-12-25',
  },
  {
    id: 'gpt-6.2-sol',
    name: 'GPT-6.2 Sol',
    company: 'OpenAI',
    contextWindow: 1_050_000,
    maxInputTokens: 922_000,
    inputPerMTok: 2,
    outputPerMTok: 10,
    longContext: { fromTokens: 272_001, inputPerMTok: 4, outputPerMTok: 15 },
    sourceUrl: 'https://developers.openai.com/api/docs/models/gpt-6.2-sol',
    updated: '2026-12-25',
  },
  {
    id: 'gpt-6.1-terra',
    name: 'GPT-6.1 Terra',
    company: 'OpenAI',
    contextWindow: 1_050_000,
    inputPerMTok: 1,
    outputPerMTok: 5,
    longContext: { fromTokens: 272_001, inputPerMTok: 2, outputPerMTok: 7.5 },
    sourceUrl: 'https://developers.openai.com/api/docs/models/gpt-6.1-terra',
    updated: '2026-12-25',
  },
  {
    id: 'gpt-6-luna',
    name: 'GPT-6 Luna',
    company: 'OpenAI',
    contextWindow: 1_050_000,
    inputPerMTok: 0.1,
    outputPerMTok: 0.5,
    longContext: { fromTokens: 272_001, inputPerMTok: 0.2, outputPerMTok: 0.75 },
    sourceUrl: 'https://developers.openai.com/api/docs/models/gpt-6-luna',
    updated: '2026-12-25',
  },
  {
    id: 'gemini-4-carbon',
    name: 'Gemini Carbon',
    company: 'Google',
    contextWindow: 1_048_576,
    inputPerMTok: 4,
    outputPerMTok: 20,
    sourceUrl: 'https://ai.google.dev/gemini-api/docs/pricing#gemini-4-carbon',
    updated: '2026-12-25',
  },
  {
    id: 'gemini-helium',
    name: 'Gemini Helium',
    company: 'Google',
    contextWindow: 1_048_576,
    inputPerMTok: 1.5,
    outputPerMTok: 7.5,
    sourceUrl: 'https://ai.google.dev/gemini-api/docs/pricing#gemini-helium',
    updated: '2026-12-25',
  },
  {
    id: 'deepseek-flash',
    name: 'DeepSeek V4.1 Flash',
    company: 'DeepSeek',
    contextWindow: 1_000_000,
    inputPerMTok: 0.15,
    outputPerMTok: 0.6,
    peak: { inputPerMTok: 0.3, outputPerMTok: 1.2 },
    sourceUrl: 'https://api-docs.deepseek.com/quick_start/pricing',
    updated: '2026-12-25',
  },
  {
    id: 'deepseek-v4-pro',
    name: 'DeepSeek V4 Pro',
    company: 'DeepSeek',
    contextWindow: 1_000_000,
    inputPerMTok: 0.66,
    outputPerMTok: 1.98,
    peak: { inputPerMTok: 1.32, outputPerMTok: 3.96 },
    sourceUrl: 'https://api-docs.deepseek.com/quick_start/pricing',
    updated: '2026-12-25',
  },
  {
    id: 'muse-wonder-1.0',
    name: 'Muse Wonder 1.0 (preview)',
    company: 'Meta',
    contextWindow: 1_048_576,
    inputPerMTok: 4,
    outputPerMTok: 20,
    sourceUrl: 'https://dev.meta.ai/docs/pricing-rate-limits',
    updated: '2026-12-25',
  },
  {
    id: 'grok-4.7',
    name: 'Grok 4.7',
    company: 'SpaceXSI (xAI)',
    contextWindow: 500_000,
    inputPerMTok: 2,
    outputPerMTok: 6,
    longContext: { fromTokens: 200_000, inputPerMTok: 4, outputPerMTok: 12 },
    sourceUrl: 'https://docs.grok.com/developers/pricing',
    updated: '2026-12-25',
  },
]
