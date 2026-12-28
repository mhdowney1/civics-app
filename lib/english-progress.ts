'use client'

import { useSyncExternalStore } from 'react'
import {
  FREE_SENTENCES,
  ROUND_SIZE,
  sentencesFor,
  type EnglishSentence,
  type EnglishTest,
} from './english-test'

// Which reading and writing sentences someone has got right. Saved rounds
// on the account come from the server; this device also keeps its own list,
// so a sentence counts straight away and before the round is saved.
// Reading is self-marked ("I read it clearly"); writing counts when the
// grader says the meaning was clear.
type Store = Record<EnglishTest, Record<string, true>>

const KEY = 'civics:english-progress'
const EVENT = 'civics:english-progress-change'
const EMPTY: Store = { reading: {}, writing: {} }

let cachedRaw: string | null = null
let cached: Store = EMPTY

function read(): Store {
  const raw = localStorage.getItem(KEY)
  if (raw === cachedRaw) return cached
  cachedRaw = raw
  try {
    const parsed = raw ? (JSON.parse(raw) as Partial<Store>) : {}
    cached = { reading: parsed.reading ?? {}, writing: parsed.writing ?? {} }
  } catch {
    cached = EMPTY
  }
  return cached
}

export function markDone(test: EnglishTest, id: string) {
  const store = read()
  if (store[test][id]) return
  localStorage.setItem(KEY, JSON.stringify({ ...store, [test]: { ...store[test], [id]: true } }))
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

export function useEnglishProgress(saved?: Partial<Record<EnglishTest, string[]>>): Store {
  const local = useSyncExternalStore(subscribe, read, () => EMPTY)
  const merge = (test: EnglishTest) => {
    const out: Record<string, true> = { ...local[test] }
    for (const id of saved?.[test] ?? []) out[id] = true
    return out
  }
  return { reading: merge('reading'), writing: merge('writing') }
}

/** Saves a finished round to the account. Failing quietly keeps practice working offline. */
export async function saveRound(test: EnglishTest, results: { id: string; ok: boolean }[]) {
  try {
    await fetch('/api/english-rounds', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        test,
        sentenceIds: results.map((r) => r.id),
        missedSentenceIds: results.filter((r) => !r.ok).map((r) => r.id),
      }),
    })
  } catch {
    // Offline or not saved: the device list still has it.
  }
}

/** The sentences someone can practice: the first few free, all once paid. */
export function availableSentences(test: EnglishTest, paid: boolean): EnglishSentence[] {
  const all = sentencesFor(test)
  return paid ? all : all.slice(0, FREE_SENTENCES)
}

/** A round of 3, like the interview: ones not yet right come first. */
export function pickRound(test: EnglishTest, paid: boolean, done: Record<string, true>): EnglishSentence[] {
  const pool = availableSentences(test, paid)
  const shuffled = [...pool].sort(() => Math.random() - 0.5)
  const fresh = shuffled.filter((s) => !done[s.id])
  const rest = shuffled.filter((s) => done[s.id])
  return [...fresh, ...rest].slice(0, ROUND_SIZE)
}
