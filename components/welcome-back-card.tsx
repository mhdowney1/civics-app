'use client'

import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { daysBetween, useLocalToday } from '@/lib/local-date'

interface Props {
  firstName: string | null
  confident: number
  needsPractice: number
  total: number
  interviewDate: string | null
}

// Shown in the landing hero to someone who has already paid, in place of
// the price and checkout.
export function WelcomeBackCard({ firstName, confident, needsPractice, total, interviewDate }: Props) {
  const t = useTranslations('landing.welcome')
  const today = useLocalToday()
  // Null until the browser knows today's date, so server and client agree.
  const days = interviewDate && today ? daysBetween(today, interviewDate) : null
  const pct = total > 0 ? Math.round((confident / total) * 100) : 0

  return (
    <div>
      <h2 className="font-display text-2xl font-semibold tracking-tight">
        {firstName ? t('titleName', { name: firstName }) : t('title')}
      </h2>

      <div className="mt-5">
        <div className="flex items-baseline justify-between gap-3 text-sm">
          <span className="font-semibold">{t('mastered', { confident, total })}</span>
          <span className="text-muted">{pct}%</span>
        </div>
        <div
          className="mt-2 h-2 overflow-hidden rounded-full bg-background"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={confident}
        >
          <div className="h-full rounded-full bg-primary transition-[width]" style={{ width: `${pct}%` }} />
        </div>
        {needsPractice > 0 && (
          <p className="mt-2 text-sm text-muted">{t('practice', { n: needsPractice })}</p>
        )}
      </div>

      <p className="mt-4 min-h-5 text-sm">
        {days === null ? (
          !interviewDate && (
            <Link href="/dashboard" className="font-semibold underline underline-offset-2">
              {t('noDate')}
            </Link>
          )
        ) : days === 0 ? (
          <span className="font-semibold">{t('interviewToday')}</span>
        ) : days > 0 ? (
          <span className="font-semibold">{t('interviewIn', { days })}</span>
        ) : null}
      </p>

      <Link
        href="/dashboard"
        className="mt-5 block rounded-2xl bg-primary px-6 py-4 text-center text-base font-semibold text-primary-foreground transition hover:opacity-90"
      >
        {t('continue')}
      </Link>
      <Link
        href="/test"
        className="mt-3 block text-center text-sm font-semibold text-muted hover:text-foreground"
      >
        {t('mock')}
      </Link>
    </div>
  )
}
