import { auth } from '@clerk/nextjs/server'
import { and, desc, eq } from 'drizzle-orm'
import { db } from '@/db/client'
import { englishRounds } from '@/db/schema'
import type { EnglishTest } from './english-test'

export interface EnglishRound {
  id: number
  test: EnglishTest
  score: number
  total: number
  missedSentenceIds: string[]
  takenAt: string
}

export interface EnglishHistory {
  rounds: EnglishRound[]
  /** Sentences got right at least once, from every saved round. */
  done: Record<EnglishTest, string[]>
}

const EMPTY: EnglishHistory = { rounds: [], done: { reading: [], writing: [] } }

// Saved reading and writing rounds, newest first. Returns nothing rather
// than failing if the table isn't there yet, so the pages still work
// before the database change is run.
export async function getEnglishHistory(test?: EnglishTest): Promise<EnglishHistory> {
  const { userId } = await auth()
  if (!userId) return EMPTY
  try {
    const rows = await db
      .select()
      .from(englishRounds)
      .where(test ? and(eq(englishRounds.userId, userId), eq(englishRounds.test, test)) : eq(englishRounds.userId, userId))
      .orderBy(desc(englishRounds.takenAt))
    const done: Record<EnglishTest, Set<string>> = { reading: new Set(), writing: new Set() }
    for (const r of rows) {
      const t = r.test as EnglishTest
      if (!done[t]) continue
      for (const id of r.sentenceIds) if (!r.missedSentenceIds.includes(id)) done[t].add(id)
    }
    return {
      rounds: rows.map((r) => ({
        id: r.id,
        test: r.test as EnglishTest,
        score: r.score,
        total: r.total,
        missedSentenceIds: r.missedSentenceIds,
        takenAt: r.takenAt.toISOString(),
      })),
      done: { reading: [...done.reading], writing: [...done.writing] },
    }
  } catch (err) {
    console.error('english_rounds read failed', err)
    return EMPTY
  }
}
