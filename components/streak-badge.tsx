'use client'

import { useTranslations } from 'next-intl'
import { daysBetween, localDateKey, useLocalToday } from '@/lib/local-date'

interface StreakBadgeProps {
  streak: number
  lastStudiedAt: string | null // ISO timestamp
}

export function StreakBadge({ streak, lastStudiedAt }: StreakBadgeProps) {
  const t = useTranslations('streak')
  const today = useLocalToday()

  if (!streak && !lastStudiedAt) return null

  // "Studied today" depends on the visitor's date, so it waits for the browser.
  const ago =
    lastStudiedAt && today ? daysBetween(localDateKey(new Date(lastStudiedAt)), today) : null

  return (
    <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted">
      {streak > 1 && (
        <span className="inline-flex items-center gap-1 rounded-full border border-confident/30 bg-confident/10 px-2.5 py-1 font-medium text-confident">
          {t('dayStreak', { streak })}
        </span>
      )}
      {ago !== null && (
        <span>
          {ago === 0
            ? t('studiedToday')
            : ago === 1
              ? t('lastStudiedYesterday')
              : t('lastStudiedDaysAgo', { ago })}
        </span>
      )}
    </div>
  )
}
