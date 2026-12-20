import { getRequestConfig } from 'next-intl/server'
import { cookies, headers } from 'next/headers'
import { PAGE_LOCALE_HEADER } from '@/lib/page-locale'

// Picks whichever of English or Spanish the browser ranks higher, e.g.
// "es-MX,es;q=0.9,en;q=0.8" -> es, "en-US,en;q=0.9,es;q=0.8" -> en.
function detectLocale(acceptLanguage: string): 'en' | 'es' {
  let best: { lang: 'en' | 'es'; q: number } | null = null
  for (const part of acceptLanguage.split(',')) {
    const [tag = '', ...params] = part.trim().toLowerCase().split(';')
    const lang = tag.startsWith('es') ? 'es' : tag.startsWith('en') ? 'en' : null
    if (!lang) continue
    const qParam = params.map((p) => p.trim()).find((p) => p.startsWith('q='))
    const q = qParam ? Number.parseFloat(qParam.slice(2)) || 0 : 1
    if (!best || q > best.q) best = { lang, q }
  }
  return best?.lang ?? 'en'
}

export default getRequestConfig(async () => {
  const [cookieStore, headerStore] = await Promise.all([cookies(), headers()])

  // A page whose URL fixes its language (/es/*) wins, then the user's
  // explicit preference, then the browser's.
  const pageLocale = headerStore.get(PAGE_LOCALE_HEADER)
  const cookieLocale = cookieStore.get('civics:language')?.value
  const locale: 'en' | 'es' =
    pageLocale === 'en' || pageLocale === 'es'
      ? pageLocale
      : cookieLocale === 'en' || cookieLocale === 'es'
      ? cookieLocale
      : detectLocale(headerStore.get('accept-language') ?? '')

  return {
    locale,
    messages: (await import(`../messages/${locale}.json`)).default,
  }
})
