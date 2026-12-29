import type { MetadataRoute } from 'next'
import { QUESTIONS } from '@/lib/questions'
import { GUIDES } from '@/lib/guides'
import { VOCAB_PATHS } from '@/lib/english-vocab'
import { WHICH_TEST_PATHS } from '@/lib/test-versions'
import { N400_TERMS_PATHS } from '@/lib/n400-terms'
import {
  EN_QUESTIONS_PATH,
  ES_QUESTIONS_PATH,
  SITE_URL,
  enQuestionPath,
  esQuestionPath,
} from '@/lib/seo-paths'

// hreflang alternates for a page that exists in English and Spanish.
function bothLanguages(enPath: string, esPath: string) {
  return {
    languages: {
      'en-US': `${SITE_URL}${enPath}`,
      'es-US': `${SITE_URL}${esPath}`,
      'x-default': `${SITE_URL}${enPath}`,
    },
  }
}

export default function sitemap(): MetadataRoute.Sitemap {
  const questionPages: MetadataRoute.Sitemap = QUESTIONS.flatMap((q) => {
    const alternates = bothLanguages(enQuestionPath(q.id), esQuestionPath(q.id))
    const page = {
      lastModified: new Date('2026-12-20'),
      changeFrequency: 'yearly' as const,
      priority: 0.7,
      alternates,
    }
    return [
      { url: `${SITE_URL}${enQuestionPath(q.id)}`, ...page },
      { url: `${SITE_URL}${esQuestionPath(q.id)}`, ...page },
    ]
  })
  const indexAlternates = bothLanguages(EN_QUESTIONS_PATH, ES_QUESTIONS_PATH)

  const vocabPages: MetadataRoute.Sitemap = (['reading', 'writing'] as const).flatMap((test) => {
    const { en, es } = VOCAB_PATHS[test]
    const page = {
      lastModified: new Date('2026-12-28'),
      changeFrequency: 'yearly' as const,
      priority: 0.8,
      alternates: bothLanguages(en, es),
    }
    return [
      { url: `${SITE_URL}${en}`, ...page },
      { url: `${SITE_URL}${es}`, ...page },
    ]
  })

  const whichTestPage = {
    lastModified: new Date('2026-12-28'),
    changeFrequency: 'monthly' as const,
    priority: 0.8,
    alternates: bothLanguages(WHICH_TEST_PATHS.en, WHICH_TEST_PATHS.es),
  }
  const whichTestPages: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}${WHICH_TEST_PATHS.en}`, ...whichTestPage },
    { url: `${SITE_URL}${WHICH_TEST_PATHS.es}`, ...whichTestPage },
  ]

  const termsPage = {
    lastModified: new Date('2026-12-29'),
    changeFrequency: 'yearly' as const,
    priority: 0.7,
    alternates: bothLanguages(N400_TERMS_PATHS.en, N400_TERMS_PATHS.es),
  }
  const termsPages: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}${N400_TERMS_PATHS.en}`, ...termsPage },
    { url: `${SITE_URL}${N400_TERMS_PATHS.es}`, ...termsPage },
  ]

  const guidePages: MetadataRoute.Sitemap = GUIDES.map((g) => ({
    url: `https://civicsstudy.com/guides/${g.slug}`,
    lastModified: new Date(g.updated),
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }))

  return [
    {
      url: 'https://civicsstudy.com',
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 1,
    },
    {
      url: `${SITE_URL}${EN_QUESTIONS_PATH}`,
      lastModified: new Date('2026-12-20'),
      changeFrequency: 'yearly',
      priority: 0.9,
      alternates: indexAlternates,
    },
    {
      url: `${SITE_URL}${ES_QUESTIONS_PATH}`,
      lastModified: new Date('2026-12-20'),
      changeFrequency: 'yearly',
      priority: 0.9,
      alternates: indexAlternates,
    },
    {
      url: 'https://civicsstudy.com/sign-up',
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 0.5,
    },
    {
      url: 'https://civicsstudy.com/guides',
      lastModified: new Date('2026-12-23'),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: 'https://civicsstudy.com/about',
      lastModified: new Date('2026-12-23'),
      changeFrequency: 'yearly',
      priority: 0.5,
    },
    {
      url: 'https://civicsstudy.com/privacy',
      lastModified: new Date('2026-12-14'),
      changeFrequency: 'yearly',
      priority: 0.2,
    },
    {
      url: 'https://civicsstudy.com/terms',
      lastModified: new Date('2026-12-15'),
      changeFrequency: 'yearly',
      priority: 0.2,
    },
    ...guidePages,
    ...vocabPages,
    ...whichTestPages,
    ...termsPages,
    ...questionPages,
  ]
}
