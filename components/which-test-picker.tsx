'use client'

import { useState } from 'react'
import Link from 'next/link'
import { track } from '@/lib/analytics'
import { RULE_6520, TEST_VERSIONS, type TestVersion } from '@/lib/test-versions'

type Lang = 'en' | 'es'

const COPY = {
  en: {
    question: 'When was your N-400 received?',
    before: 'Before October 20, 2025',
    after: 'On or after October 20, 2025',
    notSure: 'Not sure? Look for the "Received Date" on your receipt notice (Form I-797C).',
    yourTest: 'Your test',
    title: (v: TestVersion) => `The ${v} civics test`,
    study: 'questions to study',
    asked: 'asked at most',
    pass: 'right to pass',
    stop: (v: TestVersion) =>
      `The officer stops as soon as you get ${TEST_VERSIONS[v].pass} right, or after ${TEST_VERSIONS[v].failAt} wrong.`,
    practice2025: 'Our mock interviews follow the same rule.',
    cta2025: 'Practice the 2025 test free →',
    note2008:
      "Civics Study's civics questions are the 2025 set, so they won't match your test. Reading and writing practice is the same for both versions.",
    interest: "I'd use 2008 practice",
    interestThanks: "Thanks, noted. It helps us decide what to build next.",
    rule6520: `65 or older with a green card for 20+ years? You study ${RULE_6520.bank} questions and need ${RULE_6520.pass} of ${RULE_6520.asked}, and you can take it in your language.`,
    rule6520Link: 'See the 65/20 rule',
    signUp: '/sign-up',
  },
  es: {
    question: '¿Cuándo recibió USCIS tu N-400?',
    before: 'Antes del 20 de octubre de 2025',
    after: 'El 20 de octubre de 2025 o después',
    notSure: '¿No estás seguro? Busca la "Received Date" en tu aviso de recibo (Formulario I-797C).',
    yourTest: 'Tu examen',
    title: (v: TestVersion) => `El examen cívico de ${v}`,
    study: 'preguntas para estudiar',
    asked: 'como máximo',
    pass: 'correctas para aprobar',
    stop: (v: TestVersion) =>
      `El oficial se detiene cuando tienes ${TEST_VERSIONS[v].pass} correctas, o después de ${TEST_VERSIONS[v].failAt} incorrectas.`,
    practice2025: 'Nuestras entrevistas de práctica siguen la misma regla.',
    cta2025: 'Practica el examen de 2025 gratis →',
    note2008:
      'Las preguntas cívicas de Civics Study son las de 2025, así que no coinciden con tu examen. La práctica de lectura y escritura es igual para las dos versiones.',
    interest: 'Me interesa practicar el de 2008',
    interestThanks: 'Gracias, lo anotamos. Nos ayuda a decidir qué crear después.',
    rule6520: `¿Tienes 65 años o más y más de 20 años con tarjeta de residencia? Estudias ${RULE_6520.bank} preguntas, necesitas ${RULE_6520.pass} de ${RULE_6520.asked} y puedes hacerlo en tu idioma.`,
    rule6520Link: 'Ver la regla 65/20 (en inglés)',
    signUp: '/sign-up?lang=es',
  },
} as const

export function WhichTestPicker({ lang }: { lang: Lang }) {
  const c = COPY[lang]
  const [version, setVersion] = useState<TestVersion | null>(null)
  const [interested, setInterested] = useState(false)

  function pick(v: TestVersion) {
    setVersion(v)
    track('which_test_checked', { version: v, lang })
  }

  const v = version ? TEST_VERSIONS[version] : null
  return (
    <section className="mt-8 rounded-3xl border border-border bg-card p-5 sm:p-6">
      <h2 className="font-display text-xl font-semibold">{c.question}</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {(['2008', '2025'] as const).map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={version === option}
            onClick={() => pick(option)}
            className={`rounded-2xl border px-4 py-4 text-left font-semibold transition ${
              version === option ? 'border-confident bg-confident/5 ring-1 ring-confident/30' : 'border-border bg-background hover:border-foreground/40'
            }`}
          >
            {option === '2008' ? c.before : c.after}
          </button>
        ))}
      </div>
      <p className="mt-3 text-sm text-muted">{c.notSure}</p>

      {version && v && (
        <div className="mt-6 animate-fade-in border-t border-border pt-6" aria-live="polite">
          <p className="text-xs uppercase tracking-[0.18em] text-muted">{c.yourTest}</p>
          <p className="mt-1 font-display text-2xl font-semibold">{c.title(version)}</p>
          <div className="mt-4 grid grid-cols-3 gap-3">
            {[
              [v.bank, c.study],
              [v.asked, c.asked],
              [v.pass, c.pass],
            ].map(([n, label]) => (
              <div key={String(label)} className="rounded-2xl border border-border bg-background px-3 py-4 text-center">
                <div className="font-display text-3xl font-semibold">{n}</div>
                <div className="mt-1 text-xs text-muted">{label}</div>
              </div>
            ))}
          </div>
          <p className="mt-4 text-sm text-muted">
            {c.stop(version)} {version === '2025' && c.practice2025}
          </p>
          {version === '2025' ? (
            <Link
              href={c.signUp}
              className="mt-4 inline-block rounded-xl bg-primary px-5 py-3 font-display text-sm font-semibold text-primary-foreground transition hover:opacity-90"
            >
              {c.cta2025}
            </Link>
          ) : (
            <div className="mt-4 rounded-2xl border border-dashed border-border p-4">
              <p className="text-sm">{c.note2008}</p>
              {interested ? (
                <p className="mt-3 text-sm font-semibold text-confident">{c.interestThanks}</p>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    track('practice_2008_interest', { lang })
                    setInterested(true)
                  }}
                  className="mt-3 rounded-xl border border-border bg-card px-4 py-2 text-sm font-semibold transition hover:border-foreground/40"
                >
                  {c.interest}
                </button>
              )}
            </div>
          )}
          <p className="mt-5 text-sm text-muted">
            {c.rule6520}{' '}
            <Link href="/guides/65-20-rule" className="underline hover:text-foreground">
              {c.rule6520Link}
            </Link>
          </p>
        </div>
      )}
    </section>
  )
}
