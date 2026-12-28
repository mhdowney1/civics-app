import Link from 'next/link'
import { SiteFooter } from '@/components/site-footer'
import { jsonLdScript } from '@/lib/structured-data'
import { SITE_URL } from '@/lib/seo-paths'
import {
  READING_VOCAB,
  READING_VOCAB_URL,
  VOCAB_PATHS,
  WRITING_VOCAB,
  WRITING_VOCAB_URL,
} from '@/lib/english-vocab'
import { FREE_SENTENCES, READING_SENTENCES, WRITING_SENTENCES, type EnglishTest } from '@/lib/english-test'

type Lang = 'en' | 'es'

const COPY = {
  en: {
    back: '← Civics Study',
    reading: {
      h1: 'Citizenship reading test vocabulary',
      description: 'All 64 words on the official USCIS reading vocabulary list for the naturalization test, grouped by topic, with example sentences and free practice.',
      answer:
        'USCIS publishes the words that appear on the reading part of the naturalization test. At your interview you read one of up to three sentences out loud. Here is the full official list, grouped the way USCIS groups it, with example sentences to practice.',
    },
    writing: {
      h1: 'Citizenship writing test vocabulary',
      description: 'All 75 words on the official USCIS writing vocabulary list for the naturalization test, grouped by topic, with example sentences and free practice.',
      answer:
        'USCIS publishes the words that appear on the writing part of the naturalization test. At your interview the officer reads a sentence and you write it down, and you need one of up to three right. Here is the full official list, grouped the way USCIS groups it, with example sentences to practice.',
    },
    howTitle: 'How the test works',
    howReading: [
      'The officer gives you a sentence to read out loud. Read one of up to three correctly and you pass.',
      'Read every important word. Leaving out a short word or a small pronunciation slip is fine if the meaning comes through.',
      'Long pauses, skipping an important word or saying a different word count as a miss.',
    ],
    howWriting: [
      'The officer reads a sentence out loud and you write it. Write one of up to three correctly and you pass.',
      'Spelling, capital letter and punctuation mistakes are fine if the officer can still understand the sentence.',
      'Writing a different word, an abbreviation, or only one or two words counts as a miss.',
    ],
    listTitle: (n: number) => `All ${n} words`,
    examplesTitle: 'Example sentences',
    examplesDesc: 'Sentences in the style of the test, using only words from this list.',
    ctaTitle: (test: EnglishTest) => (test === 'reading' ? 'Practice the reading test' : 'Practice the writing test'),
    ctaDesc: (test: EnglishTest) =>
      test === 'reading'
        ? `Read sentences out loud, tap a word to hear it, and mark yourself. ${FREE_SENTENCES} sentences free.`
        : `Hear a sentence, type it, and see exactly what to fix. ${FREE_SENTENCES} sentences free.`,
    ctaButton: 'Start free →',
    other: (test: EnglishTest) => (test === 'reading' ? 'Writing test vocabulary →' : 'Reading test vocabulary →'),
    guide: 'How the reading and writing test works →',
    faqTitle: 'Common questions',
    faqs: (test: EnglishTest) => [
      {
        q: 'Are these the official USCIS words?',
        a: `Yes. This is the USCIS ${test === 'reading' ? 'Reading' : 'Writing'} Vocabulary for the Naturalization Test (revised July 2014), the list USCIS links from its study page.`,
      },
      {
        q: 'Did the 2025 civics test change the English test?',
        a: 'No. The 2025 change replaced the civics questions for people who filed Form N-400 on or after October 20, 2025. The reading and writing tests stayed the same.',
      },
      {
        q: 'Will the sentences at my interview be the same as these examples?',
        a: 'Probably not word for word. USCIS does not publish its test sentences, only the vocabulary. The examples here use only words from the list, so they practice the same words.',
      },
    ],
    source: 'Source: USCIS',
    sourceLink: (test: EnglishTest) => `${test === 'reading' ? 'Reading' : 'Writing'} Vocabulary for the Naturalization Test (rev. 07/14)`,
    switchLang: 'Ver en español',
  },
  es: {
    back: '← Civics Study',
    reading: {
      h1: 'Vocabulario del examen de lectura para la ciudadanía',
      description: 'Las 64 palabras de la lista oficial de vocabulario de lectura de USCIS para el examen de naturalización, con su significado en español y oraciones de ejemplo.',
      answer:
        'USCIS publica las palabras que aparecen en la parte de lectura del examen de naturalización. En tu entrevista lees en voz alta una de hasta tres oraciones. Aquí está la lista oficial completa, agrupada como la agrupa USCIS, con el significado en español y oraciones de ejemplo para practicar.',
    },
    writing: {
      h1: 'Vocabulario del examen de escritura para la ciudadanía',
      description: 'Las 75 palabras de la lista oficial de vocabulario de escritura de USCIS para el examen de naturalización, con su significado en español y oraciones de ejemplo.',
      answer:
        'USCIS publica las palabras que aparecen en la parte de escritura del examen de naturalización. En tu entrevista el oficial lee una oración y tú la escribes, y necesitas una de hasta tres bien. Aquí está la lista oficial completa, agrupada como la agrupa USCIS, con el significado en español y oraciones de ejemplo para practicar.',
    },
    howTitle: 'Cómo funciona el examen',
    howReading: [
      'El oficial te da una oración para leer en voz alta. Si lees bien una de hasta tres, apruebas.',
      'Lee todas las palabras importantes. Omitir una palabra corta o un pequeño error de pronunciación está bien si se entiende el significado.',
      'Las pausas largas, saltar una palabra importante o decir otra palabra cuentan como error.',
    ],
    howWriting: [
      'El oficial lee una oración en voz alta y tú la escribes. Si escribes bien una de hasta tres, apruebas.',
      'Los errores de ortografía, mayúsculas y puntuación están bien si el oficial puede entender la oración.',
      'Escribir otra palabra, una abreviatura, o solo una o dos palabras cuenta como error.',
    ],
    listTitle: (n: number) => `Las ${n} palabras`,
    examplesTitle: 'Oraciones de ejemplo',
    examplesDesc: 'Oraciones al estilo del examen, con solo palabras de esta lista. El examen es en inglés.',
    ctaTitle: (test: EnglishTest) => (test === 'reading' ? 'Practica el examen de lectura' : 'Practica el examen de escritura'),
    ctaDesc: (test: EnglishTest) =>
      test === 'reading'
        ? `Lee oraciones en voz alta, toca una palabra para escucharla y evalúate. ${FREE_SENTENCES} oraciones gratis.`
        : `Escucha una oración, escríbela y ve exactamente qué corregir. ${FREE_SENTENCES} oraciones gratis.`,
    ctaButton: 'Empezar gratis →',
    other: (test: EnglishTest) => (test === 'reading' ? 'Vocabulario del examen de escritura →' : 'Vocabulario del examen de lectura →'),
    guide: 'Cómo funciona el examen de lectura y escritura (en inglés) →',
    faqTitle: 'Preguntas frecuentes',
    faqs: (test: EnglishTest) => [
      {
        q: '¿Son las palabras oficiales de USCIS?',
        a: `Sí. Es la lista ${test === 'reading' ? 'Reading' : 'Writing'} Vocabulary for the Naturalization Test (revisada en julio de 2014), la que USCIS enlaza en su página de estudio. Los significados en español son nuestros.`,
      },
      {
        q: '¿El examen cívico de 2025 cambió el examen de inglés?',
        a: 'No. El cambio de 2025 reemplazó las preguntas cívicas para quienes presentaron el Formulario N-400 el 20 de octubre de 2025 o después. Los exámenes de lectura y escritura siguen igual.',
      },
      {
        q: '¿Las oraciones de mi entrevista serán iguales a estos ejemplos?',
        a: 'Probablemente no palabra por palabra. USCIS no publica sus oraciones, solo el vocabulario. Los ejemplos usan solo palabras de la lista, así que practicas las mismas palabras.',
      },
    ],
    source: 'Fuente: USCIS',
    sourceLink: (test: EnglishTest) => `${test === 'reading' ? 'Reading' : 'Writing'} Vocabulary for the Naturalization Test (rev. 07/14)`,
    switchLang: 'View in English',
  },
} as const

export function vocabularyMetadata(test: EnglishTest, lang: Lang) {
  const c = COPY[lang][test]
  const path = VOCAB_PATHS[test][lang]
  const title = `${c.h1} (official USCIS list) | Civics Study`
  const titleEs = `${c.h1} (lista oficial de USCIS) | Civics Study`
  return {
    title: lang === 'es' ? titleEs : title,
    description: c.description,
    alternates: {
      canonical: path,
      languages: {
        'en-US': VOCAB_PATHS[test].en,
        'es-US': VOCAB_PATHS[test].es,
        'x-default': VOCAB_PATHS[test].en,
      },
    },
    openGraph: {
      title: c.h1,
      url: `${SITE_URL}${path}`,
      ...(lang === 'es' ? { locale: 'es_US' } : {}),
    },
  }
}

// The public reading or writing vocabulary page, in English or Spanish.
export function VocabularyPage({ test, lang }: { test: EnglishTest; lang: Lang }) {
  const c = COPY[lang]
  const groups = test === 'reading' ? READING_VOCAB : WRITING_VOCAB
  const examples = (test === 'reading' ? READING_SENTENCES : WRITING_SENTENCES).slice(0, FREE_SENTENCES)
  const count = groups.reduce((n, g) => n + g.words.length, 0)
  const otherLang: Lang = lang === 'en' ? 'es' : 'en'
  const otherTest: EnglishTest = test === 'reading' ? 'writing' : 'reading'
  const faqs = c.faqs(test)
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    inLanguage: lang === 'es' ? 'es-US' : 'en-US',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(faqJsonLd)} />
      <main className="mx-auto max-w-3xl px-5 py-12">
        <header>
          <div className="flex items-center justify-between gap-3">
            <Link href="/" className="text-xs uppercase tracking-[0.18em] text-muted hover:text-foreground">
              {c.back}
            </Link>
            <a href={VOCAB_PATHS[test][otherLang]} hrefLang={otherLang} lang={otherLang} className="text-sm text-muted underline hover:text-foreground">
              {c.switchLang}
            </a>
          </div>
          <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight sm:text-4xl">{c[test].h1}</h1>
          <p className="mt-3 text-muted">{c[test].answer}</p>
        </header>

        <section className="mt-8">
          <h2 className="font-display text-xl font-semibold">{c.howTitle}</h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-muted">
            {(test === 'reading' ? c.howReading : c.howWriting).map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </section>

        <section className="mt-10">
          <h2 className="font-display text-xl font-semibold">{c.listTitle(count)}</h2>
          <div className="mt-4 space-y-6">
            {groups.map((g) => (
              <div key={g.heading.en}>
                <h3 className="border-b border-border pb-2 font-display text-base font-semibold">
                  {g.heading[lang]}
                </h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {g.words.map((w) => (
                    <li
                      key={w.word}
                      className="rounded-xl border border-border bg-card px-3 py-2"
                    >
                      <span lang="en" className="font-semibold">{w.word}</span>
                      {lang === 'es' && w.es !== w.word && (
                        <span className="block text-xs text-muted">{w.es}</span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-10">
          <h2 className="font-display text-xl font-semibold">{c.examplesTitle}</h2>
          <p className="mt-1 text-sm text-muted">{c.examplesDesc}</p>
          <ol className="mt-3 space-y-2">
            {examples.map((s) => (
              <li key={s.id} lang="en" className="rounded-xl border border-border bg-card px-4 py-3 text-lg">
                {s.text}
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-10 rounded-2xl border border-confident/30 bg-confident/5 p-6">
          <h2 className="font-display text-lg font-semibold">{c.ctaTitle(test)}</h2>
          <p className="mt-1 text-sm text-muted">{c.ctaDesc(test)}</p>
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
            {faqs.map((f) => (
              <div key={f.q}>
                <dt className="font-semibold">{f.q}</dt>
                <dd className="mt-1 text-muted">{f.a}</dd>
              </div>
            ))}
          </dl>
        </section>

        <nav className="mt-10 flex flex-col gap-2 text-sm">
          <Link href={VOCAB_PATHS[otherTest][lang]} className="text-muted underline hover:text-foreground">
            {c.other(test)}
          </Link>
          <Link href="/guides/citizenship-reading-writing-test" className="text-muted underline hover:text-foreground">
            {c.guide}
          </Link>
        </nav>

        <p className="mt-8 text-xs text-muted">
          {c.source}:{' '}
          <a href={test === 'reading' ? READING_VOCAB_URL : WRITING_VOCAB_URL} className="underline" target="_blank" rel="noopener noreferrer">
            {c.sourceLink(test)}
          </a>
        </p>
      </main>
      <SiteFooter locale={lang} alternateHref={VOCAB_PATHS[test][otherLang]} />
    </>
  )
}
