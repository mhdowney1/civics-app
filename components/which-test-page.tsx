import Link from 'next/link'
import { SiteFooter } from '@/components/site-footer'
import { WhichTestPicker } from '@/components/which-test-picker'
import { jsonLdScript } from '@/lib/structured-data'
import { SITE_URL } from '@/lib/seo-paths'
import { RULE_6520, TEST_VERSIONS, USCIS_STUDY_URL, VERIFIED_ON, WHICH_TEST_PATHS } from '@/lib/test-versions'

type Lang = 'en' | 'es'

const T08 = TEST_VERSIONS['2008']
const T25 = TEST_VERSIONS['2025']

const COPY = {
  en: {
    title: 'Which civics test will I take? 2008 vs 2025 | Civics Study',
    description:
      'Check in 10 seconds whether you take the 2008 or 2025 US citizenship civics test. It depends only on when USCIS received your N-400.',
    kicker: 'Free checker',
    h1: 'Which civics test will I take?',
    answer:
      'It depends on one date: when USCIS received your Form N-400. Filed before October 20, 2025, you take the 2008 civics test. Filed on or after October 20, 2025, you take the 2025 test. Your interview date doesn\'t change it.',
    tableTitle: 'The two tests side by side',
    rows: [
      ['Who takes it', 'N-400 received before Oct 20, 2025', 'N-400 received on or after Oct 20, 2025'],
      ['Questions to study', String(T08.bank), String(T25.bank)],
      ['Asked at most', String(T08.asked), String(T25.asked)],
      ['Right answers to pass', String(T08.pass), String(T25.pass)],
      ['The test ends after', `${T08.pass} right or ${T08.failAt} wrong`, `${T25.pass} right or ${T25.failAt} wrong`],
      ['65/20 rule', `${RULE_6520.bank} questions to study, ${RULE_6520.pass} of ${RULE_6520.asked} to pass`, `${RULE_6520.bank} questions to study, ${RULE_6520.pass} of ${RULE_6520.asked} to pass`],
    ],
    head: ['', '2008 test', '2025 test'],
    faqTitle: 'Common questions',
    faqs: [
      {
        q: 'Does my interview date decide which test I take?',
        a: 'No. USCIS decides by the date you filed Form N-400. If you filed before October 20, 2025, you take the 2008 test even if your interview is in 2026.',
      },
      {
        q: 'Where do I find my filing date?',
        a: 'On the receipt notice USCIS sent after you applied (Form I-797C). Look for the Received Date.',
      },
      {
        q: 'If I fail and retake it, which version do I get?',
        a: 'You get two chances to pass on the same application: the interview and one retest. Both fall under the same application, so the version follows that application\'s filing date. A new N-400 filed on or after October 20, 2025 uses the 2025 test.',
      },
      {
        q: 'Did the English test change?',
        a: 'No. Reading one of three sentences, writing one of three sentences and speaking during the interview are the same for both versions.',
      },
    ],
    verified: (d: string) => `Checked against uscis.gov on ${d}.`,
    source: 'Source: USCIS, Study for the Test',
    guides: 'Read the guide to the 2025 changes →',
    guideHref: '/guides/2025-civics-test-changes',
    switchLang: 'Ver en español',
    back: '← Civics Study',
  },
  es: {
    title: '¿Qué examen cívico me toca? 2008 o 2025 | Civics Study',
    description:
      'Averigua en 10 segundos si te toca el examen cívico de ciudadanía de 2008 o de 2025. Solo depende de cuándo recibió USCIS tu N-400.',
    kicker: 'Verificador gratis',
    h1: '¿Qué examen cívico me toca?',
    answer:
      'Depende de una sola fecha: cuándo recibió USCIS tu Formulario N-400. Si lo presentaste antes del 20 de octubre de 2025, te toca el examen cívico de 2008. Si lo presentaste el 20 de octubre de 2025 o después, te toca el de 2025. La fecha de tu entrevista no lo cambia.',
    tableTitle: 'Los dos exámenes, lado a lado',
    rows: [
      ['Quién lo toma', 'N-400 recibido antes del 20 de oct. de 2025', 'N-400 recibido el 20 de oct. de 2025 o después'],
      ['Preguntas para estudiar', String(T08.bank), String(T25.bank)],
      ['Preguntas como máximo', String(T08.asked), String(T25.asked)],
      ['Correctas para aprobar', String(T08.pass), String(T25.pass)],
      ['El examen termina tras', `${T08.pass} correctas o ${T08.failAt} incorrectas`, `${T25.pass} correctas o ${T25.failAt} incorrectas`],
      ['Regla 65/20', `${RULE_6520.bank} preguntas, ${RULE_6520.pass} de ${RULE_6520.asked} para aprobar`, `${RULE_6520.bank} preguntas, ${RULE_6520.pass} de ${RULE_6520.asked} para aprobar`],
    ],
    head: ['', 'Examen de 2008', 'Examen de 2025'],
    faqTitle: 'Preguntas frecuentes',
    faqs: [
      {
        q: '¿La fecha de mi entrevista decide qué examen me toca?',
        a: 'No. USCIS lo decide por la fecha en que presentaste el Formulario N-400. Si lo presentaste antes del 20 de octubre de 2025, te toca el examen de 2008 aunque tu entrevista sea en 2026.',
      },
      {
        q: '¿Dónde encuentro la fecha en que lo presenté?',
        a: 'En el aviso de recibo que USCIS te envió después de presentar la solicitud (Formulario I-797C). Busca la "Received Date".',
      },
      {
        q: 'Si repruebo y lo vuelvo a tomar, ¿qué versión me toca?',
        a: 'Tienes dos oportunidades de aprobar con la misma solicitud: la entrevista y un segundo intento. Las dos son parte de la misma solicitud, así que la versión sigue la fecha de esa solicitud. Un N-400 nuevo presentado el 20 de octubre de 2025 o después usa el examen de 2025.',
      },
      {
        q: '¿Cambió el examen de inglés?',
        a: 'No. Leer una de tres oraciones, escribir una de tres oraciones y hablar durante la entrevista es igual en las dos versiones.',
      },
    ],
    verified: (d: string) => `Verificado en uscis.gov el ${d}.`,
    source: 'Fuente: USCIS, Study for the Test',
    guides: 'Lee la guía de los cambios de 2025 (en inglés) →',
    guideHref: '/guides/2025-civics-test-changes',
    switchLang: 'View in English',
    back: '← Civics Study',
  },
} as const

export function whichTestMetadata(lang: Lang) {
  const c = COPY[lang]
  return {
    title: c.title,
    description: c.description,
    alternates: {
      canonical: WHICH_TEST_PATHS[lang],
      languages: {
        'en-US': WHICH_TEST_PATHS.en,
        'es-US': WHICH_TEST_PATHS.es,
        'x-default': WHICH_TEST_PATHS.en,
      },
    },
    openGraph: {
      title: c.h1,
      description: c.description,
      url: `${SITE_URL}${WHICH_TEST_PATHS[lang]}`,
      ...(lang === 'es' ? { locale: 'es_US' } : {}),
    },
  }
}

// The public "Which test do I take?" page, in English or Spanish.
export function WhichTestPage({ lang }: { lang: Lang }) {
  const c = COPY[lang]
  const other: Lang = lang === 'en' ? 'es' : 'en'
  const verifiedDate = new Intl.DateTimeFormat(lang === 'es' ? 'es-US' : 'en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(VERIFIED_ON))
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    inLanguage: lang === 'es' ? 'es-US' : 'en-US',
    mainEntity: c.faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  }
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(faqJsonLd)} />
      <main className="mx-auto max-w-3xl px-5 py-12">
        <div className="flex items-center justify-between gap-3">
          <Link href="/" className="text-xs uppercase tracking-[0.18em] text-muted hover:text-foreground">
            {c.back}
          </Link>
          <a href={WHICH_TEST_PATHS[other]} hrefLang={other} lang={other} className="text-sm text-muted underline hover:text-foreground">
            {c.switchLang}
          </a>
        </div>
        <p className="mt-6 text-xs uppercase tracking-[0.18em] text-confident">{c.kicker}</p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">{c.h1}</h1>
        <p className="mt-3 text-muted">{c.answer}</p>

        <WhichTestPicker lang={lang} />

        <section className="mt-10">
          <h2 className="font-display text-xl font-semibold">{c.tableTitle}</h2>
          <div className="mt-3 overflow-x-auto rounded-2xl border border-border">
            <table className="w-full min-w-[480px] text-left text-sm">
              <thead className="bg-card">
                <tr>
                  {c.head.map((h, i) => (
                    <th key={i} scope="col" className="px-4 py-3 font-semibold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {c.rows.map(([label, a, b]) => (
                  <tr key={label} className="border-t border-border">
                    <th scope="row" className="px-4 py-3 font-medium text-muted">
                      {label}
                    </th>
                    <td className="px-4 py-3">{a}</td>
                    <td className="px-4 py-3">{b}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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

        <Link href={c.guideHref} className="mt-8 inline-block text-sm text-muted underline hover:text-foreground">
          {c.guides}
        </Link>
        <p className="mt-6 text-xs text-muted">
          <a href={USCIS_STUDY_URL} className="underline" target="_blank" rel="noopener noreferrer">
            {c.source}
          </a>
          . {c.verified(verifiedDate)}
        </p>
      </main>
      <SiteFooter locale={lang} alternateHref={WHICH_TEST_PATHS[other]} />
    </>
  )
}
