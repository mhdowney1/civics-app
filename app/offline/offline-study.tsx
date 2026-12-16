'use client'

import { useMemo, useState, useSyncExternalStore } from 'react'
import { useTranslations } from 'next-intl'
import type { CategoryName, Question } from '@/lib/types'
import { CATEGORIES } from '@/lib/types'
import { readCache, readQueue } from '@/lib/local-progress'
import { shuffle } from '@/lib/questions'
import { getCategoryName } from '@/lib/category-names'
import { useLanguage } from '@/lib/use-language'
import { useOnline } from '@/lib/use-online'
import { Wordmark } from '@/components/wordmark'
import { StudySession } from '@/app/(app)/study/study-session'

type Mode = 'all' | 'starred' | 'weak' | 'category'

interface Session {
  key: number
  mode: Mode
  category?: CategoryName
  questions: Question[]
}

// Progress lives in localStorage. The snapshot is a string so React can
// compare it; it is read on every render, so a finished session shows at once.
function readLocalSnapshot() {
  const weak = readCache()
    .filter((c) => c.status === 'needs_practice')
    .map((c) => c.questionId)
  return `${readQueue().length}|${weak.join(',')}`
}

function parseLocalSnapshot(snapshot: string) {
  const [pending = '0', weak = ''] = snapshot.split('|')
  return {
    pending: Number(pending),
    weakIds: new Set(weak ? weak.split(',').map(Number) : []),
  }
}

function subscribeStorage(cb: () => void) {
  window.addEventListener('storage', cb)
  window.addEventListener('online', cb)
  return () => {
    window.removeEventListener('storage', cb)
    window.removeEventListener('online', cb)
  }
}

export function OfflineStudy({
  questions,
  isSignedIn,
}: {
  questions: Question[]
  isSignedIn: boolean
}) {
  const t = useTranslations('offline')
  const td = useTranslations('dashboard')
  const [lang] = useLanguage()
  const online = useOnline()
  const [session, setSession] = useState<Session | null>(null)
  const local = useSyncExternalStore(subscribeStorage, readLocalSnapshot, () => '')
  const { weakIds, pending } = useMemo(() => parseLocalSnapshot(local), [local])

  const start = (mode: Mode, category?: CategoryName) => {
    const pool =
      mode === 'starred'
        ? questions.filter((q) => q.starred)
        : mode === 'weak'
          ? questions.filter((q) => weakIds.has(q.id))
          : mode === 'category'
            ? questions.filter((q) => q.category === category)
            : questions
    if (pool.length === 0) return
    setSession({ key: Date.now(), mode, category, questions: shuffle(pool) })
    window.scrollTo(0, 0)
  }

  if (session) {
    return (
      <div className="pt-[env(safe-area-inset-top)]">
        <StudySession
          key={session.key}
          initialQuestions={session.questions}
          mode={session.mode}
          category={session.category}
          isSignedIn={isSignedIn}
          onExit={() => setSession(null)}
        />
      </div>
    )
  }

  const starredCount = questions.filter((q) => q.starred).length

  return (
    <div className="mx-auto max-w-3xl px-5 pt-[calc(1.5rem+env(safe-area-inset-top))] pb-[calc(2.5rem+env(safe-area-inset-bottom))]">
      <header className="mb-10 flex items-center justify-between">
        <Wordmark />
        {!online && <OfflinePill label={t('eyebrow')} />}
      </header>

      {online ? (
        <div className="mb-8 flex flex-col gap-3 rounded-2xl border border-confident/30 bg-confident/5 p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-display text-base font-semibold text-confident">{t('backOnline')}</p>
          {/* A plain link: a full page load, so the server pages come back fresh. */}
          <a
            href={isSignedIn ? '/dashboard' : '/'}
            className="inline-flex justify-center rounded-xl bg-confident px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
          >
            {t('backOnlineCta')}
          </a>
        </div>
      ) : null}

      <div className="mb-10">
        <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
          {t('title')}
        </h1>
        <p className="mt-3 text-muted">{online ? t('subtitleOnline') : t('subtitle')}</p>
        <p className="mt-2 flex items-center gap-2 text-sm text-muted">
          <CloudIcon />
          {!online && pending > 0 ? t('pending', { n: pending }) : t('savedLocally')}
        </p>
      </div>

      <section className="mb-8">
        <h2 className="mb-3 font-display text-xl font-semibold">{td('studyModes')}</h2>
        <div className="flex flex-col gap-4">
          <ModeCard
            onClick={() => start('all')}
            title={td('allQuestionsTitle')}
            description={td('allQuestionsDesc')}
            badge={td('questionsCount', { n: questions.length })}
          />
          <ModeCard
            onClick={() => start('starred')}
            title={td('starredTitle')}
            description={td('starredDesc')}
            badge={td('questionsCount', { n: starredCount })}
          />
          <ModeCard
            onClick={() => start('weak')}
            title={td('needsPracticeTitle')}
            description={td('needsPracticeDesc')}
            badge={td('questionsCount', { n: weakIds.size })}
            disabled={weakIds.size === 0}
          />
        </div>
      </section>

      <section>
        <h3 className="mb-3 font-display text-lg font-semibold">{td('byCategory')}</h3>
        <div className="grid gap-2 sm:grid-cols-2">
          {CATEGORIES.map((name) => {
            const count = questions.filter((q) => q.category === name).length
            return (
              <button
                key={name}
                onClick={() => start('category', name)}
                className="flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3 text-left transition hover:border-confident/40 active:scale-[0.99]"
              >
                <span className="text-sm">{getCategoryName(name, lang)}</span>
                <span className="ml-3 shrink-0 text-xs text-muted">{t('categoryCount', { n: count })}</span>
              </button>
            )
          })}
        </div>
      </section>
    </div>
  )
}

function ModeCard({
  onClick,
  title,
  description,
  badge,
  disabled,
}: {
  onClick: () => void
  title: string
  description: string
  badge: string
  disabled?: boolean
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`flex w-full items-center justify-between rounded-2xl border bg-card px-5 py-4 text-left transition ${
        disabled
          ? 'cursor-not-allowed border-border opacity-50'
          : 'border-border hover:border-confident/40 active:scale-[0.99]'
      }`}
    >
      <div className="min-w-0 pr-4">
        <div className="font-display text-base font-semibold">{title}</div>
        <div className="mt-1 text-sm text-muted">{description}</div>
      </div>
      <span className="shrink-0 rounded-full border border-border bg-background px-3 py-1 text-xs text-muted">
        {badge}
      </span>
    </button>
  )
}

function OfflinePill({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-needs-practice/30 bg-needs-practice/10 px-2.5 py-0.5 text-xs font-medium text-needs-practice">
      <span className="h-1.5 w-1.5 animate-pulse-soft rounded-full bg-needs-practice" />
      {label}
    </span>
  )
}

function CloudIcon() {
  return (
    <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 18a4.5 4.5 0 0 1-.5-8.97A6 6 0 0 1 18 9.5a4 4 0 0 1-.5 8.5H7Z" />
      <path d="m9.5 13.5 2 2 3.5-3.5" />
    </svg>
  )
}
