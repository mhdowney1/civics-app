'use client'

import { useLocale, useTranslations } from 'next-intl'
import { useLocalToday } from '@/lib/local-date'
import type { EnglishRound } from '@/lib/server-english'

// A round passes with 1 of 3 right, like the interview.
export function roundPassed(round: Pick<EnglishRound, 'score'>): boolean {
  return round.score >= 1
}

export function RoundRow({ round, showTest = false }: { round: EnglishRound; showTest?: boolean }) {
  const t = useTranslations('english')
  const locale = useLocale()
  // Formatted in the visitor's time zone, so it waits for the browser.
  const today = useLocalToday()
  const date = new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric' }).format(new Date(round.takenAt))
  const passed = roundPassed(round)
  return (
    <li className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3">
      <span className="text-sm">
        <span className={`font-semibold ${today ? '' : 'invisible'}`}>{date}</span>{' '}
        {showTest && (
          <span className="text-muted">{round.test === 'reading' ? t('readingTitle') : t('writingTitle')} · </span>
        )}
        <span className="text-muted">{t('roundScore', { n: round.score, total: round.total })}</span>
      </span>
      <span
        className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${
          passed ? 'bg-confident/10 text-confident' : 'bg-needs-practice/10 text-needs-practice'
        }`}
      >
        {passed ? t('passed') : t('notYet')}
      </span>
    </li>
  )
}

export function RecentRounds({ rounds }: { rounds: EnglishRound[] }) {
  const t = useTranslations('english')
  if (rounds.length === 0) return null
  return (
    <section className="mt-10">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-display text-lg font-semibold">{t('recentTitle')}</h2>
        <span className="text-sm text-muted">
          {t('passedOf', { n: rounds.filter(roundPassed).length, total: rounds.length })}
        </span>
      </div>
      <ul className="mt-3 space-y-2">
        {rounds.map((r) => (
          <RoundRow key={r.id} round={r} />
        ))}
      </ul>
    </section>
  )
}
