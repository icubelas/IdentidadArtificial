export const AXIS_START = 2022
export const AXIS_END   = 2027

export interface AIModel {
  name:        string
  company:     string
  date:        string
  dateValue:   number
  description: string
  color:       string
}

export function toDateValue(year: number, month: number): number {
  return year + (month - 1) / 12
}

export function toPct(dateValue: number): number {
  const raw = (dateValue - AXIS_START) / (AXIS_END - AXIS_START) * 100
  return Math.max(0, Math.min(100, raw))
}

// Reparte puntos ordenados en filas: cada uno va a la primera fila donde queda a
// `minGap` (en %) o más del anterior, de modo que dos botones nunca se solapan.
export function packRows(pcts: number[], minGap: number): number[] {
  const lastInRow: number[] = []
  return pcts.map(pct => {
    const free = lastInRow.findIndex(last => pct - last >= minGap)
    const row = free === -1 ? lastInRow.length : free
    lastInRow[row] = pct
    return row
  })
}

export const AI_MODELS: AIModel[] = [
  // OpenAI
  { name: 'GPT-3.5', company: 'OpenAI', date: 'Nov 2022', dateValue: toDateValue(2022, 11), color: '#10A37F', description: 'Base del primer ChatGPT, publicado el 30 de noviembre de 2022 como vista previa gratuita.' },
  { name: 'GPT-4', company: 'OpenAI', date: 'Mar 2023', dateValue: toDateValue(2023,  3), color: '#10A37F', description: 'Acepta texto e imágenes, aunque se lanzó solo con entrada de texto; la de imágenes llegó después.' },
  { name: 'GPT-4o', company: 'OpenAI', date: 'May 2024', dateValue: toDateValue(2024,  5), color: '#10A37F', description: 'Audio, imagen y texto en un solo modelo. OpenAI cita una respuesta media a audio de 320 milisegundos.' },
  { name: 'o1', company: 'OpenAI', date: 'Sep 2024', dateValue: toDateValue(2024,  9), color: '#10A37F', description: 'Publicado como o1-preview. Dedica más tiempo a razonar antes de responder.' },
  { name: 'o3', company: 'OpenAI', date: 'Abr 2025', dateValue: toDateValue(2025,  4), color: '#10A37F', description: 'Disponible el 16 de abril de 2025, junto a o4-mini. Razona usando las herramientas de ChatGPT, como la búsqueda web.' },
  { name: 'GPT-4.1', company: 'OpenAI', date: 'Abr 2025', dateValue: toDateValue(2025,  4), color: '#10A37F', description: 'Modelo para la API, con mejoras en código, seguimiento de instrucciones y contexto largo, según OpenAI.' },
  { name: 'GPT-5', company: 'OpenAI', date: 'Ago 2025', dateValue: toDateValue(2025,  8), color: '#10A37F', description: 'Sistema unificado que decide cuándo responder rápido y cuándo razonar más tiempo. Disponible para todos los usuarios de ChatGPT.' },
  { name: 'GPT-5.5', company: 'OpenAI', date: 'Abr 2026', dateValue: toDateValue(2026,  4), color: '#10A37F', description: 'Orientado a trabajo profesional y tareas de agente. OpenAI publicó un 82,7 % en Terminal-Bench 2.0.' },
  { name: 'GPT-5.6 Sol', company: 'OpenAI', date: 'Jul 2026', dateValue: toDateValue(2026,  7), color: '#10A37F', description: 'Disponibilidad general el 9 de julio, tras una vista previa limitada en junio. Llega con Terra y Luna; el modo ultra coordina varios agentes en paralelo.' },
  { name: 'GPT-6 Astra', company: 'OpenAI', date: 'Sep 2026', dateValue: toDateValue(2026,  9), color: '#10A37F', description: 'Publicado el 3 de septiembre para trabajos complejos de principio a fin: razonamiento, código, uso del ordenador e investigación.' },
  { name: 'GPT-6 Sol y Luna', company: 'OpenAI', date: 'Sep 2026', dateValue: toDateValue(2026,  9), color: '#10A37F', description: 'Publicados el 22 de septiembre. Luna salió a 0,10 dólares por millón de tokens de entrada y Sol, a 2 dólares.' },
  { name: 'GPT-6.3 Astra', company: 'OpenAI', date: 'Dic 2026', dateValue: toDateValue(2026, 12), color: '#10A37F', description: 'Publicado el 11 de diciembre. Admite audio directo en la API e incorpora, en beta, turnos de razonamiento de hasta 24 horas.' },

  // Claude (Anthropic)
  { name: 'Claude 1', company: 'Claude', date: 'Mar 2023', dateValue: toDateValue(2023,  3), color: '#CC785C', description: 'Primer modelo público de Anthropic, lanzado el 14 de marzo de 2023.' },
  { name: 'Claude 2', company: 'Claude', date: 'Jul 2023', dateValue: toDateValue(2023,  7), color: '#CC785C', description: 'Hasta 100 000 tokens por petición, suficiente para documentos de cientos de páginas.' },
  { name: 'Claude 3 Opus', company: 'Claude', date: 'Mar 2024', dateValue: toDateValue(2024,  3), color: '#CC785C', description: 'El mayor de una familia de tres tamaños: Haiku, Sonnet y Opus. Anthropic lo situó por delante de sus competidores en la mayoría de pruebas habituales.' },
  { name: 'Claude 3.5 Sonnet', company: 'Claude', date: 'Jun 2024', dateValue: toDateValue(2024,  6), color: '#CC785C', description: 'El doble de rápido que Claude 3 Opus y con mejores resultados en las pruebas de Anthropic.' },
  { name: 'Claude 3.7 Sonnet', company: 'Claude', date: 'Feb 2025', dateValue: toDateValue(2025,  2), color: '#CC785C', description: 'Modelo híbrido: responde al instante o razona paso a paso, y la API permite fijar cuánto. Se presentó junto a Claude Code.' },
  { name: 'Claude Sonnet 4', company: 'Claude', date: 'May 2025', dateValue: toDateValue(2025,  5), color: '#CC785C', description: 'Sucesor de Sonnet 3.7, con mejoras en código y razonamiento. Disponible también para usuarios gratuitos.' },
  { name: 'Claude Opus 4', company: 'Claude', date: 'May 2025', dateValue: toDateValue(2025,  5), color: '#CC785C', description: 'Pensado para tareas largas y agentes. Anthropic publicó un 72,5 % en SWE-bench.' },
  { name: 'Claude Opus 4.8', company: 'Claude', date: 'May 2026', dateValue: toDateValue(2026,  5), color: '#CC785C', description: 'Según Anthropic, unas cuatro veces menos propenso que su predecesor a pasar por alto fallos en su propio código.' },
  { name: 'Claude Fable 5', company: 'Claude', date: 'Jun 2026', dateValue: toDateValue(2026,  6), color: '#CC785C', description: 'Primer modelo de clase Mythos para uso general. Las consultas sobre ciertos temas sensibles las responde Opus 4.8.' },
  { name: 'Claude Opus 5', company: 'Claude', date: 'Jul 2026', dateValue: toDateValue(2026,  7), color: '#CC785C', description: 'Publicado el 24 de julio como sucesor de Opus 4.8, con ventana de contexto de 1 millón de tokens.' },
  { name: 'Claude Opus 5.5', company: 'Claude', date: 'Sep 2026', dateValue: toDateValue(2026,  9), color: '#CC785C', description: 'Publicado el 22 de septiembre para programación con agentes y trabajo de conocimiento de larga duración.' },
  { name: 'Claude Haiku 5.5', company: 'Claude', date: 'Oct 2026', dateValue: toDateValue(2026, 10), color: '#CC785C', description: 'Modelo para gran volumen y baja latencia, con ventana de 1 millón de tokens. Encarece la petición si la entrada supera los 100 000 tokens.' },
  { name: 'Claude Fable 5.2', company: 'Claude', date: 'Nov 2026', dateValue: toDateValue(2026, 11), color: '#CC785C', description: 'Publicado el 9 de noviembre para razonamiento exigente y tareas largas de agente. Mythos 5.2 queda para organizaciones verificadas.' },
  { name: 'Claude Opus 5.6 y Sonnet 5.6', company: 'Claude', date: 'Dic 2026', dateValue: toDateValue(2026, 12), color: '#CC785C', description: 'Publicados el 21 de diciembre. Mantienen los precios de Opus 5.5 y Sonnet 5.5.' },

  // Gemini (Google)
  { name: 'Gemini 1.0', company: 'Gemini', date: 'Dic 2023', dateValue: toDateValue(2023, 12), color: '#8AB4F8', description: 'Diseñado desde el inicio como multimodal: texto, código, audio, imagen y vídeo.' },
  { name: 'Gemini 1.5 Pro', company: 'Gemini', date: 'May 2024', dateValue: toDateValue(2024,  5), color: '#8AB4F8', description: 'Disponibilidad general en la API en mayo; se había presentado en febrero con hasta 1 millón de tokens de contexto en vista previa privada.' },
  { name: 'Gemini 2.0 Flash', company: 'Gemini', date: 'Feb 2025', dateValue: toDateValue(2025,  2), color: '#8AB4F8', description: 'Disponibilidad general el 5 de febrero, tras una versión experimental en diciembre de 2024.' },
  { name: 'Gemini 2.5 Pro', company: 'Gemini', date: 'Mar 2025', dateValue: toDateValue(2025,  3), color: '#8AB4F8', description: 'Versión experimental de un modelo que razona antes de responder, con 1 millón de tokens de contexto.' },
  { name: 'Gemini 2.5 Flash', company: 'Gemini', date: 'Jun 2025', dateValue: toDateValue(2025,  6), color: '#8AB4F8', description: 'Primera versión estable el 17 de junio, tras una vista previa en abril.' },
  { name: 'Gemini 3 Pro', company: 'Gemini', date: 'Nov 2025', dateValue: toDateValue(2025, 11), color: '#8AB4F8', description: 'Vista previa publicada el 18 de noviembre, primer modelo de la serie Gemini 3.' },
  { name: 'Gemini 3.5 Flash', company: 'Gemini', date: 'May 2026', dateValue: toDateValue(2026,  5), color: '#8AB4F8', description: 'Orientado a agentes y código. Google lo situó por encima de Gemini 3.1 Pro en pruebas como Terminal-Bench 2.1.' },
  { name: 'Gemini 4 Argon', company: 'Gemini', date: 'Oct 2026', dateValue: toDateValue(2026, 10), color: '#8AB4F8', description: 'Publicado el 13 de octubre para código, agentes, matemáticas y ciencia. Desde el 15 de diciembre sus peticiones se redirigen a Gemini Carbon.' },
  { name: 'Gemini Carbon', company: 'Gemini', date: 'Nov 2026', dateValue: toDateValue(2026, 11), color: '#8AB4F8', description: 'Publicado el 10 de noviembre. Google lo presenta como su modelo de razonamiento más capaz.' },
  { name: 'Gemini Helium', company: 'Gemini', date: 'Dic 2026', dateValue: toDateValue(2026, 12), color: '#8AB4F8', description: 'Publicado el 18 de diciembre para tareas de gran volumen y subagentes en paralelo, con 1 millón de tokens de contexto.' },

  // Meta
  { name: 'Llama 3', company: 'Meta', date: 'Abr 2024', dateValue: toDateValue(2024,  4), color: '#4A94F5', description: 'Modelos de pesos abiertos de 8B y 70B parámetros.' },
  { name: 'Llama 3.1', company: 'Meta', date: 'Jul 2024', dateValue: toDateValue(2024,  7), color: '#4A94F5', description: 'Añade una versión de 405B parámetros y amplía el contexto a 128K tokens.' },
  { name: 'Llama 4', company: 'Meta', date: 'Abr 2025', dateValue: toDateValue(2025,  4), color: '#4A94F5', description: 'Scout y Maverick: multimodales nativos con arquitectura Mixture of Experts (MoE).' },
  { name: 'Muse Spark', company: 'Meta', date: 'Abr 2026', dateValue: toDateValue(2026,  4), color: '#4A94F5', description: 'Primer modelo Muse de Meta Superintelligence Labs. Multimodal, con uso de herramientas y orquestación de varios agentes.' },
  { name: 'Muse Wonder', company: 'Meta', date: 'Oct 2026', dateValue: toDateValue(2026, 10), color: '#4A94F5', description: 'Publicado el 12 de octubre en la API de Meta y en Muse Code, orientado a programación y agentes. La API lo ofrece en vista previa.' },

  // DeepSeek
  { name: 'DeepSeek V2', company: 'DeepSeek', date: 'May 2024', dateValue: toDateValue(2024,  5), color: '#5B8DEF', description: 'Modelo MoE de 236B parámetros, 21B activos por token, con contexto de 128K.' },
  { name: 'DeepSeek V3', company: 'DeepSeek', date: 'Dic 2024', dateValue: toDateValue(2024, 12), color: '#5B8DEF', description: 'Sustituyó a la versión anterior en la API de DeepSeek el 26 de diciembre.' },
  { name: 'DeepSeek R1', company: 'DeepSeek', date: 'Ene 2025', dateValue: toDateValue(2025,  1), color: '#5B8DEF', description: 'Modelo de razonamiento con licencia MIT. DeepSeek lo equiparó en rendimiento a o1.' },
  { name: 'DeepSeek V3.2', company: 'DeepSeek', date: 'Dic 2025', dateValue: toDateValue(2025, 12), color: '#5B8DEF', description: 'Pesos publicados. Primer modelo de DeepSeek que integra el razonamiento en el uso de herramientas.' },
  { name: 'DeepSeek V4', company: 'DeepSeek', date: 'Abr 2026', dateValue: toDateValue(2026,  4), color: '#5B8DEF', description: 'Vista previa con pesos abiertos y 1 millón de tokens de contexto. La versión Pro suma 1,6 billones de parámetros, 49 000 millones activos.' },
  { name: 'DeepSeek V4.1 Flash', company: 'DeepSeek', date: 'Sep 2026', dateValue: toDateValue(2026,  9), color: '#5B8DEF', description: 'Publicado el 10 de septiembre. Es el modelo más pequeño de una arquitectura nueva, con comprensión visual nativa.' },

  // Grok (xAI)
  { name: 'Grok 1', company: 'Grok', date: 'Nov 2023', dateValue: toDateValue(2023, 11), color: '#9BA3AF', description: 'Primer modelo Grok publicado por xAI, con acceso a información en tiempo real de X.' },
  { name: 'Grok 2', company: 'Grok', date: 'Ago 2024', dateValue: toDateValue(2024,  8), color: '#9BA3AF', description: 'Beta en X junto a Grok 2 mini. La generación de imágenes se probaba con FLUX.1, de Black Forest Labs.' },
  { name: 'Grok 3', company: 'Grok', date: 'Feb 2025', dateValue: toDateValue(2025,  2), color: '#9BA3AF', description: 'Beta entrenada, según xAI, con 10 veces más cómputo que los modelos punteros anteriores. Incluye variantes de razonamiento.' },
  { name: 'Grok 4', company: 'Grok', date: 'Jul 2025', dateValue: toDateValue(2025,  7), color: '#9BA3AF', description: 'La variante Grok 4 Heavy alcanzó un 50,7 % en el subconjunto de texto de Humanity\'s Last Exam, según xAI.' },
  { name: 'Grok 4.1', company: 'Grok', date: 'Nov 2025', dateValue: toDateValue(2025, 11), color: '#9BA3AF', description: 'xAI destaca menos alucinaciones y mejor trato conversacional. La ventana de 2 millones de tokens corresponde a Grok 4.1 Fast.' },
  { name: 'Grok 4.5', company: 'Grok', date: 'Jul 2026', dateValue: toDateValue(2026,  7), color: '#9BA3AF', description: 'En la API desde el 8 de julio para código y agentes, con esfuerzo de razonamiento configurable.' },
  { name: 'Grok 4.7', company: 'Grok', date: 'Sep 2026', dateValue: toDateValue(2026,  9), color: '#9BA3AF', description: 'Publicado el 21 de septiembre, con ventana de 500K tokens y entrada de texto e imágenes.' },
]

export const COMPANIES = [...new Set(AI_MODELS.map(m => m.company))]
