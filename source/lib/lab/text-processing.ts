export const INPUT_DEBOUNCE_MS = 180
export const MAX_RENDERED_TOKENS = 600
export const MAX_SENTENCES = 12
export const MAX_SENTENCE_CHARS = 300

export function getTokenRenderLimit(tokens: number[], maxTokens = MAX_RENDERED_TOKENS) {
  return {
    visible: tokens.slice(0, maxTokens),
    hiddenCount: Math.max(0, tokens.length - maxTokens),
  }
}

export function debounce<Args extends unknown[]>(task: (...args: Args) => void, delay: number) {
  let timeout: ReturnType<typeof setTimeout> | undefined

  return (...args: Args) => {
    if (timeout) clearTimeout(timeout)
    timeout = setTimeout(() => task(...args), delay)
  }
}

// Frases de la demo de embeddings: una por línea. No recorta nada: si algo no cabe, devuelve el aviso.
export function parseSentences(text: string): { sentences: string[]; error: string | null } {
  const sentences = text.split('\n').map(s => s.trim()).filter(Boolean)
  if (sentences.length < 2) return { sentences, error: 'Escribe al menos 2 frases.' }
  if (sentences.length > MAX_SENTENCES) {
    return { sentences, error: `Introduce como máximo ${MAX_SENTENCES} frases; no se ha descartado ninguna.` }
  }
  const long = sentences.findIndex(s => s.length > MAX_SENTENCE_CHARS)
  if (long !== -1) {
    return { sentences, error: `La frase ${long + 1} tiene ${sentences[long].length} caracteres y el máximo es ${MAX_SENTENCE_CHARS}. Acórtala o divídela; no se ha recortado nada.` }
  }
  return { sentences, error: null }
}
