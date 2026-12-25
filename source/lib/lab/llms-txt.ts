// Compone un llms.txt con el orden de https://llmstxt.org: un único H1, resumen en cita,
// Base URL y detalles sin encabezado, y secciones H2 solo para listas de enlaces.

export interface LlmsTxtInput {
  name: string
  canonical: string
  description: string
  author: string
  lang: string
  paths: string[]
}

const oneLine = (value: string) => value.replace(/\s+/g, ' ').trim()

function parseBase(canonical: string): URL | null {
  try {
    const url = new URL(canonical)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url : null
  } catch {
    return null
  }
}

export function buildLlmsTxt(input: LlmsTxtInput): string {
  const base = parseBase(oneLine(input.canonical))
  const description = oneLine(input.description)
  const author = oneLine(input.author)
  const lang = oneLine(input.lang)

  const blocks = [`# ${oneLine(input.name) || 'Mi sitio'}`]
  if (description) blocks.push(`> ${description}`)
  if (base) blocks.push(`Base URL: ${base.href}`)

  const details = [author && `- Autor: ${author}`, lang && `- Idioma: ${lang}`].filter(Boolean)
  if (details.length > 0) blocks.push(details.join('\n'))
  blocks.push('El contenido de este sitio puede ser indexado por sistemas de IA para responder preguntas, siempre que se cite la fuente.')

  if (input.paths.length > 0) {
    const links = input.paths.map(path => `- [${path}](${base ? new URL(path, base).href : path})`)
    blocks.push('## Páginas principales', links.join('\n'))
  }

  return `${blocks.join('\n\n')}\n`
}
