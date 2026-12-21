import explanations from '@/data/explanations.json'
import explanationsEs from '@/data/explanations.es.json'

export function getExplanation(id: number, locale: 'en' | 'es' = 'en'): string | undefined {
  const source = locale === 'es' ? explanationsEs : explanations
  return (source as Record<string, string>)[String(id)]
}
