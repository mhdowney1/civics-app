'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useTranslations, useLocale } from 'next-intl'
import { DashboardConfetti } from '@/components/dashboard-confetti'
import { ProcessReferral } from '@/components/share-score'
import { StreakBadge } from '@/components/streak-badge'
import type { TestRun } from '@/lib/server-tests'
import type { StreakResult } from '@/lib/server-streak'
import { useLocalToday } from '@/lib/local-date'
import type { CivicsStats } from '@/lib/civics-stats'
import { InterviewCountdown } from '@/components/interview-countdown'
import { FREE_SENTENCES, sentencesFor, type EnglishTest } from '@/lib/english-test'
import { useEnglishProgress } from '@/lib/english-progress'
import { useN400Progress } from '@/lib/n400-progress'
import { roundPassed } from '@/components/english/recent-rounds'
import type { EnglishRound } from '@/lib/server-english'

interface DashboardUIProps {
  firstName: string
  stats: CivicsStats
  paid: boolean
  // Paid, or payment isn't switched on: every sentence is open.
  access: boolean
  paidParam: boolean
  // Paid but hasn't finished (or skipped) onboarding yet.
  needsSetup: boolean
  lastTest: TestRun | null
  n400Total: number
  n400Free: number
  english: {
    done: Record<EnglishTest, string[]>
    lastReading: EnglishRound | null
    lastWriting: EnglishRound | null
  }
  streak: StreakResult['streak']
  lastStudiedAt: StreakResult['lastStudiedAt']
  interviewDate: string | null
}

// The interview practice hub: the four things the officer tests, then the
// mock interview. Civics details live on /civics, past tests on /test.
export function DashboardUI({
  firstName,
  stats,
  paid,
  access,
  paidParam,
  needsSetup,
  lastTest,
  n400Total,
  n400Free,
  english,
  streak,
  lastStudiedAt,
  interviewDate,
}: DashboardUIProps) {
  const t = useTranslations('dashboard')
  const locale = useLocale()
  const { studied, confident, needsPractice, total } = stats
  return (
    <div className="mx-auto max-w-3xl px-5 py-10">
      <DashboardConfetti confident={confident} paid={paidParam} />
      <ProcessReferral />
      <div className="mb-8">
        <div className="flex items-center gap-3">
          <p className="text-sm uppercase tracking-[0.18em] text-muted">
            {studied === 0 ? t('welcome') : t('welcomeBack')}
          </p>
          {paid && (
            <span className="inline-flex items-center gap-1 rounded-full border border-confident/30 bg-confident/10 px-2.5 py-0.5 text-xs font-medium text-confident">
              {t('fullAccess')}
            </span>
          )}
        </div>
        <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
          {t('greeting', { firstName })}
        </h1>
        <StreakBadge streak={streak} lastStudiedAt={lastStudiedAt} />
      </div>

      <InterviewCountdown
        interviewDate={interviewDate}
        confident={confident}
        needsPractice={needsPractice}
        totalQuestions={total}
      />

      {needsSetup ? <FinishSetupCard /> : studied === 0 && <OnboardingCard t={t} />}

      <section className="mb-8">
        <h2 className="font-display text-2xl font-semibold tracking-tight">{t('hubTitle')}</h2>
        <p className="mt-1 text-sm text-muted">{t('hubDesc')}</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Link
            href="/civics"
            className="flex flex-col rounded-2xl border border-border bg-card p-5 transition hover:border-confident/40"
          >
            <div className="flex items-baseline justify-between gap-3">
              <span className="font-display text-lg font-semibold">{t('civicsTitle')}</span>
              <span className="shrink-0 text-xs text-muted">
                {t('civicsCount', { n: confident, total })}
              </span>
            </div>
            <p className="mt-1 text-sm text-muted">{t('civicsDesc')}</p>
            <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-background">
              <div
                className="h-full rounded-full bg-confident transition-all duration-300"
                style={{ width: `${Math.round((confident / total) * 100)}%` }}
              />
            </div>
            <span className="mt-4 text-sm font-semibold text-confident">
              {studied === 0 ? t('civicsStart') : t('civicsContinue')}
            </span>
          </Link>
          <EnglishCard test="reading" paid={access} saved={english.done.reading} last={english.lastReading} />
          <EnglishCard test="writing" paid={access} saved={english.done.writing} last={english.lastWriting} />
          <N400Card paid={access} total={n400Total} free={n400Free} />
        </div>
      </section>

      <MockCard lastTest={lastTest} />

      <Link
        href={locale === 'es' ? '/es/que-examen-civico' : '/which-civics-test'}
        className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-border px-5 py-4 transition hover:border-foreground/40"
      >
        <span>
          <span className="block font-semibold">{t('whichTestTitle')}</span>
          <span className="block text-sm text-muted">{t('whichTestDesc')}</span>
        </span>
        <span aria-hidden>→</span>
      </Link>
    </div>
  )
}

// Reading or writing practice, with how many sentences are done on this device.
function EnglishCard({
  test,
  paid,
  saved,
  last,
}: {
  test: EnglishTest
  paid: boolean
  saved: string[]
  last: EnglishRound | null
}) {
  const t = useTranslations('dashboard')
  const progress = useEnglishProgress({ [test]: saved })
  const total = sentencesFor(test).length
  const done = Object.keys(progress[test]).length
  const reading = test === 'reading'
  return (
    <Link
      href={reading ? '/reading' : '/writing'}
      className="flex flex-col rounded-2xl border border-border bg-card p-5 transition hover:border-confident/40"
    >
      <div className="flex items-baseline justify-between gap-3">
        <span className="font-display text-lg font-semibold">{reading ? t('readingTitle') : t('writingTitle')}</span>
        <span className="shrink-0 text-xs text-muted">
          {paid ? t('englishCount', { n: done, total }) : t('englishFree', { n: FREE_SENTENCES })}
        </span>
      </div>
      <p className="mt-1 text-sm text-muted">{reading ? t('readingDesc') : t('writingDesc')}</p>
      {last && (
        <p className="mt-2 text-sm">
          <span className={roundPassed(last) ? 'font-semibold text-confident' : 'font-semibold text-needs-practice'}>
            {roundPassed(last) ? t('lastPassed') : t('lastNotYet')}
          </span>{' '}
          <span className="text-muted">{t('lastRound', { n: last.score, total: last.total })}</span>
        </p>
      )}
      <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-background">
        <div
          className="h-full rounded-full bg-confident transition-all duration-300"
          style={{ width: `${Math.round((done / total) * 100)}%` }}
        />
      </div>
      <span className="mt-4 text-sm font-semibold text-confident">
        {done === 0 ? t('englishStart') : t('civicsContinue')}
      </span>
    </Link>
  )
}

// N-400 question practice, with how many questions are understood on this device.
function N400Card({ paid, total, free }: { paid: boolean; total: number; free: number }) {
  const t = useTranslations('dashboard')
  const understood = Object.keys(useN400Progress()).length
  return (
    <Link
      href="/n400"
      className="flex flex-col rounded-2xl border border-border bg-card p-5 transition hover:border-confident/40"
    >
      <div className="flex items-baseline justify-between gap-3">
        <span className="font-display text-lg font-semibold">{t('n400Title')}</span>
        <span className="shrink-0 text-xs text-muted">
          {paid ? t('n400Count', { n: understood, total }) : t('n400Free', { n: free })}
        </span>
      </div>
      <p className="mt-1 text-sm text-muted">{t('n400Desc')}</p>
      <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-background">
        <div
          className="h-full rounded-full bg-confident transition-all duration-300"
          style={{ width: `${Math.round((understood / total) * 100)}%` }}
        />
      </div>
      <span className="mt-4 text-sm font-semibold text-confident">
        {understood === 0 ? t('englishStart') : t('civicsContinue')}
      </span>
    </Link>
  )
}

function MockCard({ lastTest }: { lastTest: TestRun | null }) {
  const t = useTranslations('dashboard')
  const locale = useLocale()
  // Formatted in the visitor's time zone, so it waits for the browser.
  const today = useLocalToday()
  const date = lastTest
    ? new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric' }).format(new Date(lastTest.takenAt))
    : ''
  return (
    <section className="rounded-3xl border border-border bg-card p-6">
      <h2 className="font-display text-xl font-semibold">{t('mockTitle')}</h2>
      {lastTest ? (
        <p className="mt-2 text-sm">
          <span className={lastTest.passed ? 'font-semibold text-confident' : 'font-semibold text-needs-practice'}>
            {lastTest.passed ? t('lastPassed') : t('lastNotYet')}
          </span>{' '}
          <span className="text-muted">
            {t('lastScore', { right: lastTest.score, wrong: lastTest.total - lastTest.score })}
            <span className={today ? '' : 'invisible'}> · {date}</span>
          </span>
        </p>
      ) : (
        <p className="mt-2 text-sm text-muted">{t('mockNone')}</p>
      )}
      <p className="mt-1 text-sm text-muted">{t('mockRule')}</p>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <Link
          href="/test"
          className="flex items-center justify-center rounded-2xl border border-confident/40 bg-confident/10 px-6 py-4 font-display text-lg font-semibold text-confident transition hover:bg-confident/15"
        >
          {t('startMockTest')}
        </Link>
        {lastTest && (
          <Link href="/test/history" className="text-center text-sm text-muted hover:text-foreground">
            {t('viewAll')}
          </Link>
        )}
      </div>
    </section>
  )
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function OnboardingCard({ t }: { t: (key: string) => string }) {
  const [dismissed, setDismissed] = useState(() => {
    if (typeof window === 'undefined') return false
    return localStorage.getItem('civics:onboarding-dismissed') === '1'
  })

  if (dismissed) return null

  return (
    <div className="mb-8 rounded-2xl border border-confident/30 bg-confident/5 p-5">
      <div className="mb-3 flex items-start justify-between gap-3">
        <p className="font-display text-base font-semibold">{t('onboardingTitle')}</p>
        <button
          type="button"
          onClick={() => {
            localStorage.setItem('civics:onboarding-dismissed', '1')
            setDismissed(true)
          }}
          className="shrink-0 text-sm text-muted hover:text-foreground"
          aria-label="Dismiss"
        >
          ×
        </button>
      </div>
      <ol className="space-y-2 text-sm text-muted">
        {([1, 2, 3] as const).map((n) => (
          <li key={n} className="flex items-start gap-2">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-confident/40 text-xs font-semibold text-confident">
              {n}
            </span>
            <span>{t(`onboardingStep${n}` as 'onboardingStep1')}</span>
          </li>
        ))}
      </ol>
      <Link
        href="/study"
        className="mt-4 inline-block rounded-xl bg-confident/10 px-4 py-2 text-sm font-semibold text-confident ring-1 ring-confident/30 transition hover:bg-confident/15"
      >
        {t('onboardingCta')}
      </Link>
    </div>
  )
}

function FinishSetupCard() {
  const t = useTranslations('onboarding')
  return (
    <section className="mb-10 rounded-3xl bg-primary p-6 text-primary-foreground">
      <h2 className="font-display text-2xl font-semibold">{t('finishTitle')}</h2>
      <p className="mt-2 opacity-85">{t('finishDesc')}</p>
      <Link
        href="/onboarding"
        className="mt-5 inline-block rounded-2xl bg-card px-6 py-3 font-semibold text-foreground transition hover:opacity-90"
      >
        {t('finishCta')}
      </Link>
    </section>
  )
}
