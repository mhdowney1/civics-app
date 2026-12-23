import type { Metadata } from 'next'
import Link from 'next/link'
import { QUESTIONS } from '@/lib/questions'
import { CATEGORIES as CATEGORY_LIST } from '@/lib/types'
import { getCategoryName } from '@/lib/category-names'
import {
  EN_QUESTIONS_PATH,
  ES_QUESTIONS_PATH,
  SITE_URL,
  esQuestionPath,
  languageAlternates,
} from '@/lib/seo-paths'
import { SiteFooter } from '@/components/site-footer'

const title = 'Las 128 preguntas del examen de ciudadanía en español | Civics Study'
const description =
  'Las 128 preguntas cívicas oficiales de USCIS para la entrevista de naturalización, en español y en inglés, con sus respuestas aceptadas y una explicación de cada una.'

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: ES_QUESTIONS_PATH,
    languages: languageAlternates(EN_QUESTIONS_PATH, ES_QUESTIONS_PATH),
  },
  openGraph: {
    title,
    description,
    locale: 'es_US',
    url: `${SITE_URL}${ES_QUESTIONS_PATH}`,
  },
}

export default function PreguntasCivicasPage() {
  return (
    <>
    <main className="mx-auto max-w-3xl px-5 py-12">
      <header className="mb-10">
        <div className="flex items-center justify-between">
          <Link
            href="/?lang=es"
            className="text-xs uppercase tracking-[0.18em] text-muted hover:text-foreground"
          >
            ← Civics Study
          </Link>
          <Link
            href={EN_QUESTIONS_PATH}
            hrefLang="en"
            className="text-xs text-muted underline hover:text-foreground"
          >
            English
          </Link>
        </div>
        <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          Las 128 preguntas cívicas de USCIS
        </h1>
        <p className="mt-3 text-muted">
          Son las preguntas oficiales de la entrevista de naturalización de Estados
          Unidos. En el examen de 2025, el oficial hace hasta 20 y necesitas 12 respuestas
          correctas para aprobar. La entrevista es en inglés, así que cada pregunta muestra
          también cómo la vas a escuchar.
        </p>
        <Link
          href="/sign-up?lang=es"
          className="mt-5 inline-block rounded-xl bg-primary px-5 py-3 font-display font-semibold text-primary-foreground text-sm transition hover:opacity-90"
        >
          Practica las 128 gratis →
        </Link>
      </header>

      {CATEGORY_LIST.map((category) => {
        const qs = QUESTIONS.filter((q) => q.category === category)
        return (
          <section key={category} className="mb-10">
            <h2 className="mb-4 font-display text-lg font-semibold tracking-tight border-b border-border pb-2">
              {getCategoryName(category, 'es')}
            </h2>
            <ul className="space-y-2">
              {qs.map((q) => (
                <li key={q.id}>
                  <Link
                    href={esQuestionPath(q.id)}
                    className="flex items-start gap-3 rounded-xl border border-border bg-card px-4 py-3 text-sm transition hover:border-confident/40"
                  >
                    <span className="shrink-0 text-xs text-muted pt-0.5">#{q.id}</span>
                    <span className="text-foreground leading-snug">{q.questionEs ?? q.question}</span>
                    {q.starred && (
                      <span className="ml-auto shrink-0 text-xs text-confident font-medium">65/20</span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )
      })}

      <footer className="mt-12 rounded-2xl border border-confident/30 bg-confident/5 p-6 text-center">
        <p className="font-display text-lg font-semibold">¿Quieres empezar a practicar?</p>
        <p className="mt-1 text-sm text-muted">
          Estudia gratis con seguimiento de tu progreso. Funciona sin conexión. Sin suscripción.
        </p>
        <Link
          href="/sign-up?lang=es"
          className="mt-4 inline-block rounded-xl bg-primary px-6 py-3 font-display font-semibold text-primary-foreground text-sm transition hover:opacity-90"
        >
          Empieza a estudiar gratis →
        </Link>
      </footer>
    </main>
    <SiteFooter locale="es" alternateHref={EN_QUESTIONS_PATH} />
    </>
  )
}
