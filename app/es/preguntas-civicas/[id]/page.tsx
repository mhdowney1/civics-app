import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { QUESTIONS, getByCategory, getQuestionById } from '@/lib/questions'
import { getExplanation } from '@/lib/explanations'
import { getCategoryName } from '@/lib/category-names'
import {
  ES_QUESTIONS_PATH,
  SITE_URL,
  enQuestionPath,
  esQuestionPath,
  languageAlternates,
} from '@/lib/seo-paths'
import type { Question } from '@/lib/types'
import { SiteFooter } from '@/components/site-footer'

export function generateStaticParams(): Array<{ id: string }> {
  return QUESTIONS.map((q) => ({ id: String(q.id) }))
}

// The questions whose answer changes (senators, governor and so on) have no
// Spanish answers in the data: names stay as they are, and "Visit uscis.gov"
// is translated.
function spanishAnswers(question: Question): string[] {
  if (question.answersEs && question.answersEs.length > 0) return question.answersEs
  return question.answers.map((a) =>
    a.startsWith('Visit uscis.gov')
      ? 'Consulta uscis.gov/citizenship/testupdates para ver la respuesta actual'
      : a,
  )
}

function spanishQuestion(question: Question): string {
  return question.questionEs ?? question.question
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const question = getQuestionById(parseInt(id, 10))
  if (!question) return {}
  const title = `${spanishQuestion(question)} | Pregunta cívica de USCIS n.º ${question.id}`
  const description = `Respuesta oficial de USCIS: ${spanishAnswers(question).slice(0, 3).join('; ')}. Practica esta y las 128 preguntas cívicas gratis en civicsstudy.com.`
  const path = esQuestionPath(question.id)
  return {
    title,
    description,
    alternates: {
      canonical: path,
      languages: languageAlternates(enQuestionPath(question.id), path),
    },
    openGraph: {
      title,
      description,
      locale: 'es_US',
      url: `${SITE_URL}${path}`,
      images: [
        {
          url: `${enQuestionPath(question.id)}/opengraph-image`,
          width: 1200,
          height: 630,
        },
      ],
    },
  }
}

export default async function PreguntaPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const question = getQuestionById(parseInt(id, 10))
  if (!question) notFound()

  const questionEs = spanishQuestion(question)
  const answersEs = spanishAnswers(question)
  const category = getCategoryName(question.category, 'es')
  const prevQ = getQuestionById(question.id - 1)
  const nextQ = getQuestionById(question.id + 1)
  const explanation = getExplanation(question.id, 'es')
  const related = getByCategory(question.category)
    .filter((q) => q.id !== question.id)
    .sort((a, b) => Math.abs(a.id - question.id) - Math.abs(b.id - question.id))
    .slice(0, 4)
    .sort((a, b) => a.id - b.id)
  const url = `${SITE_URL}${esQuestionPath(question.id)}`

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Question',
    inLanguage: 'es',
    name: questionEs,
    ...(explanation && { text: explanation }),
    acceptedAnswer: answersEs.map((a) => ({ '@type': 'Answer', text: a })),
    about: { '@type': 'Thing', name: 'Examen cívico de naturalización de USCIS' },
  }
  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Civics Study', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Las 128 preguntas cívicas', item: `${SITE_URL}${ES_QUESTIONS_PATH}` },
      { '@type': 'ListItem', position: 3, name: `Pregunta ${question.id}`, item: url },
    ],
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <main className="mx-auto max-w-2xl px-5 py-12">
        <nav className="mb-8 flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.18em] text-muted">
          <Link href="/?lang=es" className="hover:text-foreground">Civics Study</Link>
          <span>/</span>
          <Link href={ES_QUESTIONS_PATH} className="hover:text-foreground">Todas las preguntas</Link>
          <span>/</span>
          <span>#{question.id}</span>
          <Link
            href={enQuestionPath(question.id)}
            hrefLang="en"
            className="ml-auto normal-case tracking-normal underline hover:text-foreground"
          >
            English
          </Link>
        </nav>

        <header className="mb-8">
          <div className="flex items-center gap-3 mb-3">
            <span className="text-xs uppercase tracking-wider text-muted">{category}</span>
            {question.starred && (
              <span className="rounded-md bg-confident/10 px-2 py-0.5 text-xs font-semibold text-confident">
                Regla 65/20
              </span>
            )}
          </div>
          <h1 className="font-display text-2xl font-semibold leading-snug tracking-tight sm:text-3xl">
            {questionEs}
          </h1>
          <p className="mt-2 text-xs text-muted">
            Pregunta cívica de USCIS n.º {question.id} de 128
          </p>
        </header>

        <section className="mb-8 rounded-2xl border border-confident/30 bg-confident/5 p-6">
          <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-confident">
            {answersEs.length > 1 ? 'Respuestas oficiales aceptadas' : 'Respuesta oficial aceptada'}
          </h2>
          <ul className="space-y-2">
            {answersEs.map((answer, i) => (
              <li
                key={i}
                className="flex items-start gap-3 rounded-xl border border-confident/20 bg-card px-4 py-3"
              >
                <span className="mt-0.5 shrink-0 text-confident">✓</span>
                <span className="text-foreground leading-snug">{answer}</span>
              </li>
            ))}
          </ul>
          {question.variable && (
            <p className="mt-4 text-xs text-muted">
              <strong className="text-foreground">Nota:</strong> esta respuesta puede cambiar
              cuando cambian los funcionarios o los hechos. Revisa siempre la respuesta actual en{' '}
              <a
                href="https://www.uscis.gov/citizenship/testupdates"
                className="underline hover:text-foreground"
                target="_blank"
                rel="noopener noreferrer"
              >
                uscis.gov
              </a>
              .
            </p>
          )}
        </section>

        <section lang="en" className="mb-8 rounded-2xl border border-border bg-card p-5">
          <h2 lang="es" className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">
            Así la escucharás en la entrevista (en inglés)
          </h2>
          <p className="font-display text-lg font-semibold leading-snug">{question.question}</p>
          <ul className="mt-3 space-y-1 text-sm text-foreground">
            {question.answers.map((a, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-confident" aria-hidden="true">✓</span>
                <span>{a}</span>
              </li>
            ))}
          </ul>
          <p lang="es" className="mt-3 text-xs text-muted">
            La entrevista es en inglés, salvo que califiques para una excepción de idioma.
            Practica decir la respuesta en voz alta en inglés.
          </p>
        </section>

        {explanation && (
          <section className="mb-8">
            <h2 className="mb-2 font-display text-xl font-semibold">Qué significa</h2>
            <p className="leading-relaxed text-foreground">{explanation}</p>
          </section>
        )}

        <section className="mb-8 rounded-2xl border border-border bg-card p-5">
          <h2 className="mb-2 font-display font-semibold">Sobre esta pregunta</h2>
          <p className="text-sm text-muted leading-relaxed">
            Es una de las 128 preguntas cívicas oficiales que USCIS puede hacer en la
            entrevista de naturalización. En el examen de 2025, el oficial hace hasta 20
            preguntas de esta lista y necesitas 12 respuestas correctas para aprobar. El
            oficial se detiene cuando llegas a 12 correctas o a 9 incorrectas.{' '}
            {question.starred && (
              <>
                Esta pregunta es parte de la{' '}
                <strong className="text-foreground">regla 65/20</strong>: si tienes 65 años o
                más y llevas 20 años o más como residente permanente, solo necesitas estudiar
                las 20 preguntas marcadas y puedes tomar el examen en tu idioma.{' '}
              </>
            )}
            El examen es oral: el oficial hace la pregunta y tú respondes en voz alta.
          </p>
        </section>

        <div className="mb-8 rounded-2xl border border-border bg-card p-6 text-center">
          <p className="font-display font-semibold">Practica esta pregunta y las otras 127</p>
          <p className="mt-1 text-sm text-muted">
            Práctica oral. Seguimiento de tu progreso. Funciona sin conexión. Gratis para empezar.
          </p>
          <Link
            href="/sign-up?lang=es"
            className="mt-4 inline-block rounded-xl bg-primary px-6 py-3 font-display font-semibold text-primary-foreground text-sm transition hover:opacity-90"
          >
            Empieza a estudiar gratis →
          </Link>
        </div>

        {related.length > 0 && (
          <section className="mb-8">
            <h2 className="mb-3 font-display text-lg font-semibold">Más preguntas sobre {category}</h2>
            <ul className="space-y-2">
              {related.map((r) => (
                <li key={r.id}>
                  <Link
                    href={esQuestionPath(r.id)}
                    className="flex gap-3 rounded-xl border border-border bg-card px-4 py-3 text-sm transition hover:border-confident/40"
                  >
                    <span className="shrink-0 text-muted">#{r.id}</span>
                    <span className="font-medium">{spanishQuestion(r)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <nav className="flex items-center justify-between">
          {prevQ ? (
            <Link
              href={esQuestionPath(prevQ.id)}
              className="flex flex-col gap-1 rounded-xl border border-border bg-card px-4 py-3 text-sm transition hover:border-confident/40 max-w-[45%]"
            >
              <span className="text-xs text-muted">← Anterior</span>
              <span className="font-medium line-clamp-1">{spanishQuestion(prevQ)}</span>
            </Link>
          ) : <div />}
          {nextQ ? (
            <Link
              href={esQuestionPath(nextQ.id)}
              className="flex flex-col gap-1 rounded-xl border border-border bg-card px-4 py-3 text-sm transition hover:border-confident/40 text-right max-w-[45%]"
            >
              <span className="text-xs text-muted">Siguiente →</span>
              <span className="font-medium line-clamp-1">{spanishQuestion(nextQ)}</span>
            </Link>
          ) : <div />}
        </nav>
      </main>
      <SiteFooter locale="es" alternateHref={enQuestionPath(question.id)} />
    </>
  )
}
