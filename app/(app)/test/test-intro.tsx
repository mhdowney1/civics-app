'use client'

import { useState, useSyncExternalStore } from 'react'
import Link from 'next/link'
import { useLocale, useTranslations } from 'next-intl'
import { MOCK_MODES, wrongToFail, type MockMode } from '@/lib/mock-modes'
import { track } from '@/lib/analytics'
import { useLocalToday } from '@/lib/local-date'
import type { TestRun } from '@/lib/server-tests'

const INTEREST_KEY = 'civics:full-interview-interest'

export function TestIntro({
  defaultMode,
  recentTests,
  totalQuestions,
}: {
  defaultMode: MockMode
  recentTests: TestRun[]
  totalQuestions: number
}) {
  const t = useTranslations('testIntro')
  const [mode, setMode] = useState<MockMode>(defaultMode)
  const { questions, pass } = MOCK_MODES[mode]
  const passedCount = recentTests.filter((r) => r.passed).length

  return (
    <div className="mx-auto max-w-2xl px-5 py-8 sm:py-10">
      <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">{t('title')}</h1>
      <p className="mt-2 text-muted">{t('desc')}</p>

      <div className="mt-6 grid grid-cols-3 gap-3">
        <Rule n={questions} label={t('ruleAsked')} />
        <Rule n={pass} label={t('rulePass')} />
        <Rule n={wrongToFail(mode)} label={t('ruleWrong')} />
      </div>

      <fieldset className="mt-8">
        <legend className="font-display text-lg font-semibold">{t('typeTitle')}</legend>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {(['standard', '6520'] as const).map((m) => (
            <label
              key={m}
              className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${
                mode === m ? 'border-confident bg-confident/5 ring-1 ring-confident/30' : 'border-border bg-card'
              }`}
            >
              <input
                type="radio"
                name="mode"
                value={m}
                checked={mode === m}
                onChange={() => setMode(m)}
                className="mt-1 accent-[var(--color-confident)]"
              />
              <span>
                <span className="block font-semibold">{m === 'standard' ? t('standard') : t('rule6520')}</span>
                <span className="block text-sm text-muted">
                  {m === 'standard'
                    ? t('standardDesc', { total: totalQuestions, n: MOCK_MODES.standard.questions, pass: MOCK_MODES.standard.pass })
                    : t('rule6520Desc', { n: MOCK_MODES['6520'].questions, pass: MOCK_MODES['6520'].pass })}
                </span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <Link
        href={`/test/run?mode=${mode}`}
        className="mt-6 flex w-full items-center justify-center rounded-2xl bg-foreground px-6 py-4 font-display text-lg font-semibold text-background transition hover:opacity-90"
      >
        {t('start')}
      </Link>
      <p className="mt-2 text-center text-xs text-muted">{t('duration')}</p>

      {recentTests.length > 0 && (
        <section className="mt-10">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="font-display text-lg font-semibold">{t('recentTitle')}</h2>
            <span className="text-sm text-muted">
              {t('passedOf', { n: passedCount, total: recentTests.length })}
            </span>
          </div>
          <ul className="mt-3 space-y-2">
            {recentTests.map((run) => (
              <RunRow key={run.id} run={run} />
            ))}
          </ul>
          <Link href="/test/history" className="mt-3 inline-block text-sm text-muted hover:text-foreground">
            {t('seeAll')}
          </Link>
        </section>
      )}

      <FullInterviewTeaser />
    </div>
  )
}

function Rule({ n, label }: { n: number; label: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card px-3 py-4 text-center">
      <div className="font-display text-3xl font-semibold">{n}</div>
      <div className="mt-1 text-xs text-muted">{label}</div>
    </div>
  )
}

function RunRow({ run }: { run: TestRun }) {
  const t = useTranslations('testIntro')
  const locale = useLocale()
  // Formatted in the visitor's time zone, so it waits for the browser.
  const today = useLocalToday()
  const date = new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric' }).format(new Date(run.takenAt))
  return (
    <li className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3">
      <span className="text-sm">
        <span className={`font-semibold ${today ? '' : 'invisible'}`}>{date}</span>{' '}
        <span className="text-muted">{t('score', { right: run.score, wrong: run.total - run.score })}</span>
      </span>
      <span
        className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${
          run.passed ? 'bg-confident/10 text-confident' : 'bg-needs-practice/10 text-needs-practice'
        }`}
      >
        {run.passed ? t('passed') : t('notYet')}
      </span>
    </li>
  )
}

function subscribeInterest(callback: () => void) {
  window.addEventListener('storage', callback)
  return () => window.removeEventListener('storage', callback)
}

// A cheap demand test: count who wants a full interview run before building it.
function FullInterviewTeaser() {
  const t = useTranslations('testIntro')
  const saved = useSyncExternalStore(
    subscribeInterest,
    () => localStorage.getItem(INTEREST_KEY) === '1',
    () => false,
  )
  const [clicked, setClicked] = useState(false)
  const done = saved || clicked
  return (
    <section className="mt-10 rounded-3xl border border-dashed border-border p-6">
      <h2 className="font-display text-lg font-semibold">{t('fullTitle')}</h2>
      <p className="mt-1 text-sm text-muted">{t('fullDesc')}</p>
      {done ? (
        <p className="mt-4 text-sm font-semibold text-confident">{t('fullThanks')}</p>
      ) : (
        <button
          type="button"
          onClick={() => {
            track('full_interview_interest')
            localStorage.setItem(INTEREST_KEY, '1')
            setClicked(true)
          }}
          className="mt-4 rounded-xl border border-border bg-card px-4 py-2 text-sm font-semibold transition hover:border-foreground/40"
        >
          {t('fullCta')}
        </button>
      )}
    </section>
  )
}
