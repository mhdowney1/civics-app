import Link from 'next/link'
import { SiteFooter } from '@/components/site-footer'
import { jsonLdScript } from '@/lib/structured-data'
import { SITE_URL } from '@/lib/seo-paths'
import { N400_EDITION, N400_FORM_URL, N400_TOPICS, type N400Topic } from '@/lib/n400'
import { N400_TERMS, N400_TERMS_PATHS, type N400Term } from '@/lib/n400-terms'

type Lang = 'en' | 'es'

const COPY = {
  en: {
    title: 'N-400 terms explained in plain English (and Spanish) | Civics Study',
    description: `${N400_TERMS.length} hard words from the Form N-400 yes/no questions, like removal proceedings, Selective Service and hereditary title, explained simply.`,
    back: '← Civics Study',
    h1: 'Form N-400 terms, explained simply',
    answer: `The yes/no questions in Part 11 of Form N-400 use legal words that can be hard to follow, especially in a second language. Here are ${N400_TERMS.length} of them in plain English, grouped by topic, with the question number where each one appears. The officer will go through these questions at your interview.`,
    notice: "These are general meanings to help you understand the questions. They are not legal advice. If you're unsure how a question applies to you, talk to an immigration attorney or a DOJ-accredited representative.",
    item: (items: string[]) => `Part 11, ${items.length > 1 ? 'items' : 'item'} ${items.join(', ')}`,
    ctaTitle: 'Practice the N-400 questions',
    ctaDesc: 'Hear each yes/no question read aloud, learn what it asks, and practice understanding it without reading. 12 questions free.',
    ctaButton: 'Start free →',
    faqTitle: 'Common questions',
    faqs: [
      { q: 'Will the officer ask me all of these questions?', a: 'The officer reviews your Form N-400 with you at the interview, including the Part 11 yes/no questions, and may ask them in their own words.' },
      { q: 'Which edition of Form N-400 are these from?', a: `Edition ${N400_EDITION}. USCIS accepts only this edition from January 19, 2027. If you filed an earlier edition, its wording may be slightly different.` },
      { q: 'Can this page tell me how to answer?', a: 'No. It explains what the words mean. Answer every question truthfully. If you are unsure how a question applies to your situation, ask an immigration attorney or a DOJ-accredited representative.' },
    ],
    source: (e: string) => `Source: USCIS Form N-400, Part 11 (edition ${e}).`,
    switchLang: 'Ver en español',
  },
  es: {
    title: 'Términos del N-400 explicados en español | Civics Study',
    description: `${N400_TERMS.length} palabras difíciles de las preguntas de sí o no del Formulario N-400, como removal proceedings, Selective Service y hereditary title, explicadas de forma sencilla.`,
    back: '← Civics Study',
    h1: 'Términos del Formulario N-400, explicados de forma sencilla',
    answer: `Las preguntas de sí o no de la Parte 11 del Formulario N-400 usan palabras legales difíciles de entender, sobre todo en otro idioma. Aquí tienes ${N400_TERMS.length} de ellas explicadas en español, agrupadas por tema, con el número de pregunta donde aparece cada una. El oficial repasará estas preguntas en tu entrevista.`,
    notice: 'Son significados generales para ayudarte a entender las preguntas. No son asesoría legal. Si no sabes cómo se aplica una pregunta a tu caso, habla con un abogado de inmigración o un representante acreditado por el DOJ.',
    item: (items: string[]) => `Parte 11, ${items.length > 1 ? 'puntos' : 'punto'} ${items.join(', ')}`,
    ctaTitle: 'Practica las preguntas del N-400',
    ctaDesc: 'Escucha cada pregunta de sí o no en voz alta, aprende qué pregunta y practica entenderla sin leerla. 12 preguntas gratis.',
    ctaButton: 'Empezar gratis →',
    faqTitle: 'Preguntas frecuentes',
    faqs: [
      { q: '¿El oficial me hará todas estas preguntas?', a: 'El oficial repasa contigo tu Formulario N-400 en la entrevista, incluidas las preguntas de sí o no de la Parte 11, y puede hacerlas con sus propias palabras.' },
      { q: '¿De qué edición del Formulario N-400 son?', a: `De la edición ${N400_EDITION}. USCIS solo acepta esta edición a partir del 19 de enero de 2027. Si presentaste una edición anterior, la redacción puede ser un poco distinta.` },
      { q: '¿Esta página me dice cómo responder?', a: 'No. Explica qué significan las palabras. Responde cada pregunta con la verdad. Si no sabes cómo se aplica una pregunta a tu situación, consulta a un abogado de inmigración o a un representante acreditado por el DOJ.' },
    ],
    source: (e: string) => `Fuente: Formulario N-400 de USCIS, Parte 11 (edición ${e}).`,
    switchLang: 'View in English',
  },
} as const

export function n400TermsMetadata(lang: Lang) {
  const c = COPY[lang]
  return {
    title: c.title,
    description: c.description,
    alternates: {
      canonical: N400_TERMS_PATHS[lang],
      languages: {
        'en-US': N400_TERMS_PATHS.en,
        'es-US': N400_TERMS_PATHS.es,
        'x-default': N400_TERMS_PATHS.en,
      },
    },
    openGraph: {
      title: c.h1,
      description: c.description,
      url: `${SITE_URL}${N400_TERMS_PATHS[lang]}`,
      ...(lang === 'es' ? { locale: 'es_US' } : {}),
    },
  }
}

// The public N-400 terms page, in English or Spanish.
export function N400TermsPage({ lang }: { lang: Lang }) {
  const c = COPY[lang]
  const other: Lang = lang === 'en' ? 'es' : 'en'
  const groups = new Map<N400Topic, N400Term[]>()
  for (const t of N400_TERMS) groups.set(t.topic, [...(groups.get(t.topic) ?? []), t])
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'DefinedTermSet',
      name: c.h1,
      inLanguage: lang === 'es' ? 'es-US' : 'en-US',
      url: `${SITE_URL}${N400_TERMS_PATHS[lang]}`,
      hasDefinedTerm: N400_TERMS.map((t) => ({ '@type': 'DefinedTerm', name: t.term, description: t[lang] })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      inLanguage: lang === 'es' ? 'es-US' : 'en-US',
      mainEntity: c.faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    },
  ]
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(jsonLd)} />
      <main className="mx-auto max-w-3xl px-5 py-12">
        <div className="flex items-center justify-between gap-3">
          <Link href="/" className="text-xs uppercase tracking-[0.18em] text-muted hover:text-foreground">
            {c.back}
          </Link>
          <a href={N400_TERMS_PATHS[other]} hrefLang={other} lang={other} className="text-sm text-muted underline hover:text-foreground">
            {c.switchLang}
          </a>
        </div>
        <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight sm:text-4xl">{c.h1}</h1>
        <p className="mt-3 text-muted">{c.answer}</p>
        <aside className="mt-5 rounded-2xl border border-needs-practice/30 bg-needs-practice/5 p-4 text-sm text-muted">
          {c.notice}
        </aside>

        <div className="mt-10 space-y-10">
          {[...groups.entries()].map(([topic, terms]) => (
            <section key={topic}>
              <h2 className="border-b border-border pb-2 font-display text-xl font-semibold">
                {N400_TOPICS[topic][lang]}
              </h2>
              <dl className="mt-4 space-y-4">
                {terms.map((t) => (
                  <div key={t.term} className="rounded-2xl border border-border bg-card p-4">
                    <dt className="flex flex-wrap items-baseline justify-between gap-2">
                      <span lang="en" className="font-display text-lg font-semibold">{t.term}</span>
                      <span className="text-xs text-muted">{c.item(t.items)}</span>
                    </dt>
                    <dd className="mt-1 text-muted">{t[lang]}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </div>

        <section className="mt-10 rounded-2xl border border-confident/30 bg-confident/5 p-6">
          <h2 className="font-display text-lg font-semibold">{c.ctaTitle}</h2>
          <p className="mt-1 text-sm text-muted">{c.ctaDesc}</p>
          <Link
            href={lang === 'es' ? '/sign-up?lang=es' : '/sign-up'}
            className="mt-4 inline-block rounded-xl bg-primary px-5 py-3 font-display text-sm font-semibold text-primary-foreground transition hover:opacity-90"
          >
            {c.ctaButton}
          </Link>
        </section>

        <section className="mt-10">
          <h2 className="font-display text-xl font-semibold">{c.faqTitle}</h2>
          <dl className="mt-3 space-y-4">
            {c.faqs.map((f) => (
              <div key={f.q}>
                <dt className="font-semibold">{f.q}</dt>
                <dd className="mt-1 text-muted">{f.a}</dd>
              </div>
            ))}
          </dl>
        </section>

        <p className="mt-8 text-xs text-muted">
          <a href={N400_FORM_URL} className="underline" target="_blank" rel="noopener noreferrer">
            {c.source(N400_EDITION)}
          </a>
        </p>
      </main>
      <SiteFooter locale={lang} alternateHref={N400_TERMS_PATHS[other]} />
    </>
  )
}
