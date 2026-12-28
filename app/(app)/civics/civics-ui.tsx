'use client'

import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { LangSegment } from '@/components/lang-segment'
import { getCategoryName } from '@/lib/category-names'
import { useLanguage } from '@/lib/use-language'
import { EN_QUESTIONS_PATH, ES_QUESTIONS_PATH } from '@/lib/seo-paths'
import type { CivicsStats } from '@/lib/civics-stats'

// Everything for the civics part of the interview: overall progress, the
// study modes and the 8 topics. Opened from the civics card on the hub.
export function CivicsUI({ stats, rule6520 }: { stats: CivicsStats; rule6520: boolean }) {
  const t = useTranslations('civics')
  const [lang] = useLanguage()
  const { total, confident, needsPractice, unseen, starred, categories } = stats
  const pct = (n: number) => `${(n / total) * 100}%`

  const focus = [
    { href: '/study?mode=weak', n: needsPractice, title: t('weakTitle'), desc: t('weakDesc') },
    { href: '/study?mode=unseen', n: unseen, title: t('unseenTitle'), desc: t('unseenDesc') },
    { href: '/study', n: total, title: t('allTitle'), desc: t('allDesc') },
    { href: '/study?mode=starred', n: starred, title: t('starredTitle'), desc: t('starredDesc') },
  ]
  // 65/20 applicants only need the starred list, so it comes first for them.
  if (rule6520) focus.unshift(focus.pop()!)

  return (
    <div className="mx-auto max-w-3xl px-5 py-8 sm:py-10">
      <div className="flex items-center justify-between gap-3">
        <Link href="/dashboard" className="text-sm text-muted hover:text-foreground">
          {t('back')}
        </Link>
        <LangSegment />
      </div>

      <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
        {t('title')}
      </h1>
      <p className="mt-2 font-display text-xl">{t('confidentOf', { n: confident, total })}</p>
      <p className="mt-1 text-sm text-muted">{t('rule')}</p>

      <div
        className="mt-5 flex h-2.5 w-full overflow-hidden rounded-full bg-card"
        role="img"
        aria-label={t('barLabel', { confident, practice: needsPractice, unseen })}
      >
        <div className="h-full bg-confident" style={{ width: pct(confident) }} />
        <div className="h-full bg-needs-practice" style={{ width: pct(needsPractice) }} />
      </div>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
        <Legend color="bg-confident" label={t('legendConfident', { n: confident })} />
        <Legend color="bg-needs-practice" label={t('legendPractice', { n: needsPractice })} />
        <Legend color="bg-card ring-1 ring-border" label={t('legendUnseen', { n: unseen })} />
      </div>

      <Link
        href="/study?mode=mix"
        className="mt-6 flex items-center justify-between rounded-2xl bg-foreground px-5 py-4 text-background transition hover:opacity-90"
      >
        <span>
          <span className="block font-display text-lg font-semibold">{t('keepStudying')}</span>
          <span className="block text-sm opacity-75">{t('keepStudyingDesc')}</span>
        </span>
        <span aria-hidden className="text-xl">→</span>
      </Link>

      <h2 className="mt-8 font-display text-xl font-semibold">{t('focusOn')}</h2>
      <div className="mt-3 grid grid-cols-2 gap-3">
        {focus.map(({ href, n, title, desc }) =>
          n === 0 ? (
            <div key={href} className="rounded-2xl border border-border p-4 opacity-50">
              <FocusTile n={n} title={title} desc={desc} />
            </div>
          ) : (
            <Link
              key={href}
              href={href}
              className="rounded-2xl border border-border bg-card p-4 transition hover:border-confident/40"
            >
              <FocusTile n={n} title={title} desc={desc} />
            </Link>
          ),
        )}
      </div>

      <h2 className="mt-8 font-display text-xl font-semibold">{t('byTopic')}</h2>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {categories.map(({ name, total: catTotal, confident: catConfident }) => (
          <Link
            key={name}
            href={`/study?category=${encodeURIComponent(name)}`}
            className="group rounded-xl border border-border bg-card px-4 py-3 transition hover:border-confident/40"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm">{getCategoryName(name, lang)}</span>
              <span className="shrink-0 text-xs text-muted group-hover:text-foreground">
                {t('ofTotal', { n: catConfident, total: catTotal })}
              </span>
            </div>
            <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-background">
              <div
                className="h-full rounded-full bg-confident"
                style={{ width: `${Math.round((catConfident / catTotal) * 100)}%` }}
              />
            </div>
          </Link>
        ))}
      </div>

      <Link
        href={lang === 'es' ? ES_QUESTIONS_PATH : EN_QUESTIONS_PATH}
        className="mt-8 inline-block text-sm text-muted hover:text-foreground"
      >
        {t('browseAll', { total })}
      </Link>
    </div>
  )
}

function FocusTile({ n, title, desc }: { n: number; title: string; desc: string }) {
  return (
    <>
      <div className="font-display text-2xl font-semibold">{n}</div>
      <div className="mt-1 text-sm font-semibold">{title}</div>
      <div className="mt-0.5 text-xs text-muted">{desc}</div>
    </>
  )
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={`h-2 w-2 rounded-full ${color}`} />
      {label}
    </span>
  )
}
