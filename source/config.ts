export const SITE = {
  name: 'Identidad Artificial',
  url: 'https://identidadartificial.com',
  description: 'Artículos técnicos en español sobre IA generativa, modelos de lenguaje y agentes, con el uso de IA y el estado de revisión a la vista.',
  author: 'Ignacio Cubelas',
  github: 'https://github.com/icubelas/IdentidadArtificial',
  linkedin: 'https://www.linkedin.com/in/icubelas',
  locale: 'es-ES',
}

export const PUBLISHER = {
  '@type': 'Organization' as const,
  name: SITE.name,
  url: SITE.url,
  logo: {
    '@type': 'ImageObject',
    url: `${SITE.url}/favicon.svg`,
    width: 48,
    height: 48,
  },
}

export const AUTHOR_PERSON = {
  '@type': 'Person' as const,
  '@id': `${SITE.url}/sobre/#person`,
  name: SITE.author,
  url: `${SITE.url}/sobre/`,
  description: 'Construye sistemas editoriales con IA generativa. Especializado en LLMs, automatización editorial y arquitectura web con Astro y Cloudflare.',
  sameAs: [SITE.linkedin, SITE.github],
  knowsAbout: [
    'Inteligencia Artificial',
    'Modelos de lenguaje (LLM)',
    'Agentes de IA',
    'Inteligencia artificial generativa',
    'LLMs',
    'Automatización editorial',
    'Arquitectura web',
  ],
}
