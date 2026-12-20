// Public URLs of the English and Spanish civics question pages, and the
// hreflang alternates that link each pair.

export const SITE_URL = 'https://civicsstudy.com'
export const EN_QUESTIONS_PATH = '/civics-questions'
export const ES_QUESTIONS_PATH = '/es/preguntas-civicas'

export function enQuestionPath(id: number): string {
  return `${EN_QUESTIONS_PATH}/${id}`
}

export function esQuestionPath(id: number): string {
  return `${ES_QUESTIONS_PATH}/${id}`
}

export function languageAlternates(enPath: string, esPath: string) {
  return { 'en-US': enPath, 'es-US': esPath, 'x-default': enPath }
}
