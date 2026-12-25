export const BLOG_CATEGORIES = [
  'Modelos',
  'Inteligencia Artificial',
  'Conceptos',
  'Arquitectura',
  'Herramientas',
  'Ética',
] as const

export type BlogCategory = (typeof BLOG_CATEGORIES)[number]

export function categoryToSlug(category: BlogCategory): string {
  return category
    .toLowerCase()
    .normalize('NFD')
    // eslint-disable-next-line no-misleading-character-class
    .replace(/\p{Mn}/gu, '')
    .replace(/ /g, '-')
}

type CategoryConfig = {
  gradient: string
  icon: string
}

export const CATEGORY_CONFIG: Record<BlogCategory, CategoryConfig> = {
  Modelos: {
    gradient: 'linear-gradient(135deg, #1a1035 0%, #2d1b69 100%)',
    icon: `<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="24" cy="24" r="10" stroke="#A78BFA" stroke-width="2"/>
      <circle cx="24" cy="24" r="3" fill="#A78BFA"/>
      <line x1="24" y1="8" x2="24" y2="14" stroke="#A78BFA" stroke-width="2" stroke-linecap="round"/>
      <line x1="24" y1="34" x2="24" y2="40" stroke="#A78BFA" stroke-width="2" stroke-linecap="round"/>
      <line x1="8" y1="24" x2="14" y2="24" stroke="#A78BFA" stroke-width="2" stroke-linecap="round"/>
      <line x1="34" y1="24" x2="40" y2="24" stroke="#A78BFA" stroke-width="2" stroke-linecap="round"/>
      <line x1="12.7" y1="12.7" x2="17" y2="17" stroke="#A78BFA" stroke-width="2" stroke-linecap="round"/>
      <line x1="31" y1="31" x2="35.3" y2="35.3" stroke="#A78BFA" stroke-width="2" stroke-linecap="round"/>
      <line x1="35.3" y1="12.7" x2="31" y2="17" stroke="#A78BFA" stroke-width="2" stroke-linecap="round"/>
      <line x1="17" y1="31" x2="12.7" y2="35.3" stroke="#A78BFA" stroke-width="2" stroke-linecap="round"/>
    </svg>`,
  },
  'Inteligencia Artificial': {
    gradient: 'linear-gradient(135deg, #0f1f35 0%, #0e3460 100%)',
    icon: `<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="14" width="28" height="20" rx="4" stroke="#60A5FA" stroke-width="2"/>
      <circle cx="17" cy="22" r="2.5" fill="#60A5FA"/>
      <circle cx="24" cy="22" r="2.5" fill="#60A5FA"/>
      <circle cx="31" cy="22" r="2.5" fill="#60A5FA"/>
      <line x1="17" y1="27" x2="31" y2="27" stroke="#60A5FA" stroke-width="2" stroke-linecap="round"/>
      <line x1="16" y1="10" x2="16" y2="14" stroke="#60A5FA" stroke-width="2" stroke-linecap="round"/>
      <line x1="24" y1="10" x2="24" y2="14" stroke="#60A5FA" stroke-width="2" stroke-linecap="round"/>
      <line x1="32" y1="10" x2="32" y2="14" stroke="#60A5FA" stroke-width="2" stroke-linecap="round"/>
      <line x1="16" y1="34" x2="16" y2="38" stroke="#60A5FA" stroke-width="2" stroke-linecap="round"/>
      <line x1="24" y1="34" x2="24" y2="38" stroke="#60A5FA" stroke-width="2" stroke-linecap="round"/>
      <line x1="32" y1="34" x2="32" y2="38" stroke="#60A5FA" stroke-width="2" stroke-linecap="round"/>
    </svg>`,
  },
  Conceptos: {
    gradient: 'linear-gradient(135deg, #0f2820 0%, #064e3b 100%)',
    icon: `<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M24 8C18 8 13 13 13 19c0 4 2 7.5 5 9.5V32h12v-3.5c3-2 5-5.5 5-9.5 0-6-5-11-11-11z" stroke="#34D399" stroke-width="2" stroke-linejoin="round"/>
      <line x1="18" y1="36" x2="30" y2="36" stroke="#34D399" stroke-width="2" stroke-linecap="round"/>
      <line x1="20" y1="40" x2="28" y2="40" stroke="#34D399" stroke-width="2" stroke-linecap="round"/>
      <line x1="24" y1="8" x2="24" y2="5" stroke="#34D399" stroke-width="2" stroke-linecap="round"/>
      <line x1="36" y1="19" x2="39" y2="19" stroke="#34D399" stroke-width="2" stroke-linecap="round"/>
      <line x1="9" y1="19" x2="12" y2="19" stroke="#34D399" stroke-width="2" stroke-linecap="round"/>
    </svg>`,
  },
  Arquitectura: {
    gradient: 'linear-gradient(135deg, #1f1200 0%, #451a03 100%)',
    icon: `<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <polyline points="8,34 18,18 28,26 38,12" stroke="#FB923C" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="6" y="32" width="8" height="8" rx="1" stroke="#FB923C" stroke-width="2"/>
      <rect x="20" y="22" width="8" height="18" rx="1" stroke="#FB923C" stroke-width="2"/>
      <rect x="34" y="16" width="8" height="24" rx="1" stroke="#FB923C" stroke-width="2"/>
    </svg>`,
  },
  Herramientas: {
    gradient: 'linear-gradient(135deg, #1a1a0f 0%, #3d3d00 100%)',
    icon: `<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M30 10a8 8 0 0 0-8 8c0 1 .2 2 .5 2.8L10 33a2.8 2.8 0 1 0 4 4l12.2-12.5c.8.3 1.8.5 2.8.5a8 8 0 1 0 1-15z" stroke="#FBBF24" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="30" cy="18" r="2" fill="#FBBF24"/>
    </svg>`,
  },
  Ética: {
    gradient: 'linear-gradient(135deg, #1f0f2e 0%, #4c1d95 100%)',
    icon: `<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M24 8l3 9h9l-7 5 3 9-8-6-8 6 3-9-7-5h9z" stroke="#C084FC" stroke-width="2" stroke-linejoin="round"/>
    </svg>`,
  },
}

/** Curated entry points; slugs must belong to their category. */
export const CATEGORY_EDITORIAL: Record<BlogCategory, { title: string; introduction: string; featuredSlugs: string[] }> = {
  Modelos: {
    title: 'Modelos de IA',
    introduction: 'Qué cambia con cada modelo de IA y para qué tareas resulta útil: capacidades, pruebas y límites para interpretar los anuncios con contexto.',
    featuredSlugs: ['gpt-6-astra-novedades-frente-gpt-5-6', 'gpt-5-6-sol-nueva-generacion-openai'],
  },
  'Inteligencia Artificial': {
    title: 'La IA en la práctica',
    introduction: 'Cómo se aplica la inteligencia artificial y qué efectos tiene fuera de las demostraciones: agentes, empresas y casos concretos de uso.',
    featuredSlugs: ['que-son-los-agentes-de-ia', 'airbus-ia-aterrizaje-autonomo'],
  },
  Conceptos: {
    title: 'Conceptos para comprender la IA',
    introduction: 'Las ideas que aparecen al usar un asistente de IA: contexto, instrucciones y ciclos de trabajo, y cómo influyen en sus respuestas.',
    featuredSlugs: ['como-funciona-el-contexto-en-los-llm', 'prompt-engineering-vs-loop-engineering'],
  },
  Arquitectura: {
    title: 'Cómo se construyen los sistemas de IA',
    introduction: 'Las piezas que conectan modelos, documentos y herramientas: para qué sirven, qué decisiones técnicas exigen y dónde están sus límites.',
    featuredSlugs: ['que-es-rag-generacion-aumentada-por-recuperacion', 'agentes-autonomos-2026-arquitectura-y-limites'],
  },
  Herramientas: {
    title: 'Herramientas para trabajar con IA',
    introduction: 'Aplicaciones y funciones de IA para el trabajo: qué permiten hacer, cómo encajan en una tarea y qué comprobar antes de depender de ellas.',
    featuredSlugs: ['openai-devday-2026-novedades-planes-cuentas', 'claude-code-security-anthropic'],
  },
  Ética: {
    title: 'Ética y decisiones sobre IA',
    introduction: 'Cómo afecta el uso de la IA a creadores, equipos y usuarios, con los argumentos y las decisiones que acompañan a la tecnología.',
    featuredSlugs: ['ia-desarrollo-videojuegos-debate'],
  },
}

/** Nombre visible y tema de las etiquetas con página propia. El tema completa «N artículos sobre…». */
export const TAG_EDITORIAL: Record<string, { name: string; topic: string }> = {
  openai: { name: 'OpenAI', topic: 'OpenAI: los modelos GPT, ChatGPT y Codex, la investigación en seguridad y matemáticas y los anuncios de la compañía' },
  anthropic: { name: 'Anthropic', topic: 'Anthropic: los modelos Claude, el acceso a Mythos y Fable, la ciberseguridad y la salida a bolsa de la compañía' },
  agentes: { name: 'Agentes', topic: 'agentes: cómo planifican, qué herramientas usan, qué productos los incorporan y dónde están sus límites' },
  'agentes-ia': { name: 'Agentes de IA', topic: 'agentes de IA en la práctica: programación, uso del ordenador, seguridad informática y problemas matemáticos' },
  llm: { name: 'LLM', topic: 'grandes modelos de lenguaje (LLM): contexto, recuperación de documentos, instrucciones, agentes y lanzamientos' },
  ciberseguridad: { name: 'Ciberseguridad', topic: 'ciberseguridad e IA: búsqueda de vulnerabilidades, revisión de código y modelos con acceso restringido' },
  claude: { name: 'Claude', topic: 'Claude, el modelo de Anthropic: lanzamientos, agentes gestionados, caídas del servicio y negocio de la compañía' },
  mythos: { name: 'Claude Mythos', topic: 'Claude Mythos, de Anthropic: lanzamiento, vulnerabilidades encontradas y decisiones del Gobierno de EE. UU.' },
  fable: { name: 'Claude Fable', topic: 'Claude Fable, de Anthropic: lanzamiento, relación con Mythos y restricciones de acceso del Gobierno de EE. UU.' },
  chatgpt: { name: 'ChatGPT', topic: 'ChatGPT: planes y novedades, agentes para equipos de trabajo, Codex en el móvil y caídas del servicio' },
  razonamiento: { name: 'Razonamiento', topic: 'razonamiento en modelos de IA: qué hacen antes de responder, para qué tareas sirve y qué se sabe de sus límites' },
  apple: { name: 'Apple', topic: 'Apple y la inteligencia artificial: Siri, Apple Intelligence y su integración en los dispositivos de la marca' },
  'apple-intelligence': { name: 'Apple Intelligence', topic: 'Apple Intelligence: funciones anunciadas, relación con Siri y papel dentro del ecosistema de Apple' },
  siri: { name: 'Siri', topic: 'Siri y su renovación con Apple Intelligence: qué ha anunciado Apple y cómo encaja en sus dispositivos' },
  google: { name: 'Google', topic: 'Google y su inteligencia artificial: los mundos interactivos de Genie 3, los agentes personales y Gemini' },
  automatizacion: { name: 'Automatización', topic: 'automatización con IA: agentes que ejecutan tareas, modelos que toman decisiones y límites de su autonomía' },
  productividad: { name: 'Productividad', topic: 'productividad con IA: agentes gestionados, espacios de trabajo en ChatGPT y herramientas para equipos' },
  codex: { name: 'Codex', topic: 'Codex, el agente de programación de OpenAI: trabajo desde el móvil, novedades y acceso según el plan' },
  'gpt-5-6': { name: 'GPT-5.6', topic: 'GPT-5.6, de OpenAI: qué modelos forman la familia, cómo se presentaron y qué cambió con GPT-6 Astra' },
  astro: { name: 'Astro', topic: 'Astro en este sitio: por qué se eligió para publicar el blog y cómo se optimizan sus imágenes en AVIF' },
}

const TAG_NAMES: Record<string, string> = {
  'gpt-5-5': 'GPT-5.5',
  'gpt-6': 'GPT-6',
  'gpt-6-astra': 'GPT-6 Astra',
  'gpt-image-2': 'GPT Image 2',
  'agentes-de-ia': 'Agentes de IA',
  'seguridad-ia': 'Seguridad de la IA',
  'claude-code': 'Claude Code',
  'claude-fable-5': 'Claude Fable 5',
  'claude-opus': 'Claude Opus',
  'ios-27': 'iOS 27',
  'genie-3': 'Genie 3',
  'rtx-spark': 'RTX Spark',
  'typesafe-ai': 'TypeSafe AI',
  'navier-stokes': 'Navier-Stokes',
  'no-cot': 'No-CoT',
  'zero-day': 'Zero-day',
  'revision-codigo': 'Revisión de código',
  'modelos-decision': 'Modelos de decisión',
  'chips-ia': 'Chips de IA',
  openclaw: 'OpenClaw',
  deepmind: 'DeepMind',
}

// Siglas y tildes que el slug pierde
const TAG_WORDS: Record<string, string> = {
  ai: 'AI', amd: 'AMD', api: 'API', avif: 'AVIF', ia: 'IA', npc: 'NPC', rag: 'RAG', wwdc: 'WWDC',
  autonomia: 'autonomía', aviacion: 'aviación', etica: 'ética', generacion: 'generación',
  graficos: 'gráficos', inversion: 'inversión', investigacion: 'investigación', matematicas: 'matemáticas',
  optimizacion: 'optimización', programacion: 'programación', regulacion: 'regulación',
  valoracion: 'valoración', vision: 'visión',
}

export function getTagName(tag: string): string {
  const known = TAG_EDITORIAL[tag]?.name ?? TAG_NAMES[tag]
  if (known) return known
  const name = tag.split('-').map(word => TAG_WORDS[word] ?? word).join(' ')
  return name.charAt(0).toLocaleUpperCase('es') + name.slice(1)
}

export function getTagDescription(tag: string, count: number): string {
  const topic = TAG_EDITORIAL[tag]?.topic
  return topic
    ? `${count} artículos sobre ${topic}.`
    : `${count} artículos en español sobre ${getTagName(tag)}, con enlaces a temas relacionados. Cada uno indica su estado de revisión.`
}
