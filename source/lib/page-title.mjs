const MAX_TITLE_LENGTH = 60

/** Añade la marca solo si el título completo cabe en los resultados de búsqueda. */
export function buildPageTitle(title, siteName) {
  if (title === siteName) return `${siteName} | Blog de IA en Español`
  const branded = `${title} — ${siteName}`
  return branded.length <= MAX_TITLE_LENGTH ? branded : title
}
