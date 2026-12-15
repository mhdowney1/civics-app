'use client'

import { useSyncExternalStore } from 'react'

// Calendar dates in the visitor's own time zone. `new Date('2026-09-10')` means
// midnight UTC, which is still Sept 9 in the Americas, so never parse a plain
// date that way.

export function parseLocalDate(ymd: string): Date {
  const [y, m, d] = ymd.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function localDateKey(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

// Whole days from `from` to `to`, both YYYY-MM-DD.
export function daysBetween(from: string, to: string): number {
  return Math.round((parseLocalDate(to).getTime() - parseLocalDate(from).getTime()) / 86400000)
}

const noSubscription = () => () => {}

// Today's date in the visitor's time zone, or null while rendering on the
// server and hydrating. The server can't know the visitor's date, so anything
// that depends on it renders on the client only, and the two renders agree.
export function useLocalToday(): string | null {
  return useSyncExternalStore(
    noSubscription,
    () => localDateKey(new Date()),
    () => null,
  )
}
