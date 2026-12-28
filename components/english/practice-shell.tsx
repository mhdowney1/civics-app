'use client'

import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { LangSegment } from '@/components/lang-segment'
import { FREE_SENTENCES, ROUND_SIZE, sentencesFor, type EnglishTest } from '@/lib/english-test'

export function PracticeHeader({ test, step }: { test: EnglishTest; step: number | null }) {
  const t = useTranslations('english')
  return (
    <header>
      <div className="flex items-center justify-between gap-3">
        <Link href="/dashboard" className="text-sm text-muted hover:text-foreground">
          {t('back')}
        </Link>
        <LangSegment />
      </div>
      <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight">
        {test === 'reading' ? t('readingTitle') : t('writingTitle')}
      </h1>
      {step !== null && (
        <p className="mt-1 text-xs uppercase tracking-[0.18em] text-muted">
          {t('sentenceOf', { n: step + 1, total: ROUND_SIZE })}
        </p>
      )}
    </header>
  )
}

export function SpeedToggle({ slow, onChange }: { slow: boolean; onChange: (slow: boolean) => void }) {
  const t = useTranslations('english')
  return (
    <div className="flex w-fit items-center rounded-full border border-border bg-background p-0.5 text-sm">
      {[true, false].map((value) => (
        <button
          key={String(value)}
          type="button"
          aria-pressed={slow === value}
          onClick={() => onChange(value)}
          className={`rounded-full px-3 py-1 font-semibold transition ${
            slow === value ? 'bg-foreground text-background' : 'text-muted hover:text-foreground'
          }`}
        >
          {value ? t('slow') : t('normal')}
        </button>
      ))}
    </div>
  )
}

// Shown after 3 sentences: the result, the rule, and for free users the
// rest of the sentences.
export function RoundSummary({
  test,
  correct,
  paid,
  onAgain,
}: {
  test: EnglishTest
  correct: number
  paid: boolean
  onAgain: () => void
}) {
  const t = useTranslations('english')
  const total = sentencesFor(test).length
  return (
    <div className="mt-8 animate-fade-in">
      <section className="rounded-3xl border border-border bg-card p-6 text-center">
        <p className="text-sm uppercase tracking-[0.18em] text-muted">{t('roundDone')}</p>
        <p className="mt-2 font-display text-5xl font-semibold">
          {correct}/{ROUND_SIZE}
        </p>
        <p className="mt-3 text-sm text-muted">
          {correct > 0
            ? test === 'reading' ? t('roundPassReading') : t('roundPassWriting')
            : t('roundNotYet')}
        </p>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={onAgain}
            className="rounded-2xl bg-foreground px-5 py-3 font-semibold text-background transition hover:opacity-90"
          >
            {t('again')}
          </button>
          <Link
            href="/dashboard"
            className="rounded-2xl border border-border px-5 py-3 font-semibold transition hover:border-foreground/40"
          >
            {t('backToHub')}
          </Link>
        </div>
      </section>
      {!paid && (
        <section className="mt-4 rounded-3xl border border-confident/30 bg-confident/5 p-6">
          <h2 className="font-display text-lg font-semibold">
            {t('unlockTitle', { free: FREE_SENTENCES, total })}
          </h2>
          <p className="mt-1 text-sm text-muted">{t('unlockDesc')}</p>
          <Link
            href="/billing"
            className="mt-4 inline-block rounded-xl bg-confident px-4 py-2 text-sm font-semibold text-background transition hover:opacity-90"
          >
            {t('unlockCta')}
          </Link>
        </section>
      )}
    </div>
  )
}
