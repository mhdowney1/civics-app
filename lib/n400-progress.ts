'use client'

import { useSyncExternalStore } from 'react'

// N-400 questions someone has understood in Listen mode, on this device.
const KEY = 'civics:n400-progress'
const EVENT = 'civics:n400-progress-change'
const EMPTY: Record<string, true> = {}

let cachedRaw: string | null = null
let cached: Record<string, true> = EMPTY

function read(): Record<string, true> {
  const raw = localStorage.getItem(KEY)
  if (raw === cachedRaw) return cached
  cachedRaw = raw
  try {
    cached = raw ? (JSON.parse(raw) as Record<string, true>) : EMPTY
  } catch {
    cached = EMPTY
  }
  return cached
}

export function markUnderstood(item: string) {
  const done = read()
  if (done[item]) return
  localStorage.setItem(KEY, JSON.stringify({ ...done, [item]: true }))
  window.dispatchEvent(new Event(EVENT))
}

function subscribe(callback: () => void) {
  window.addEventListener(EVENT, callback)
  window.addEventListener('storage', callback)
  return () => {
    window.removeEventListener(EVENT, callback)
    window.removeEventListener('storage', callback)
  }
}

export function useN400Progress(): Record<string, true> {
  return useSyncExternalStore(subscribe, read, () => EMPTY)
}
