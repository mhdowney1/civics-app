import { auth } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'
import { db } from '@/db/client'
import { englishRounds } from '@/db/schema'
import { ROUND_SIZE, sentencesFor, type EnglishTest } from '@/lib/english-test'

export const runtime = 'nodejs'

// Saves one finished round of reading or writing practice.
export async function POST(req: Request) {
  const { userId } = await auth()
  if (!userId) {
    return NextResponse.json({ error: 'unauthenticated' }, { status: 401 })
  }

  let body: { test?: unknown; sentenceIds?: unknown; missedSentenceIds?: unknown }
  try {
    body = (await req.json()) as typeof body
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 })
  }

  if (body.test !== 'reading' && body.test !== 'writing') {
    return NextResponse.json({ error: 'invalid_test' }, { status: 400 })
  }
  const test: EnglishTest = body.test
  const known = new Set(sentencesFor(test).map((s) => s.id))
  const isIdList = (v: unknown): v is string[] =>
    Array.isArray(v) && v.every((id) => typeof id === 'string' && known.has(id)) && new Set(v).size === v.length
  const { sentenceIds, missedSentenceIds } = body
  if (
    !isIdList(sentenceIds) ||
    !isIdList(missedSentenceIds) ||
    sentenceIds.length < 1 ||
    sentenceIds.length > ROUND_SIZE ||
    !missedSentenceIds.every((id) => sentenceIds.includes(id))
  ) {
    return NextResponse.json({ error: 'invalid_body' }, { status: 400 })
  }

  try {
    await db.insert(englishRounds).values({
      userId,
      test,
      score: sentenceIds.length - missedSentenceIds.length,
      total: sentenceIds.length,
      sentenceIds,
      missedSentenceIds,
    })
  } catch (err) {
    // Most likely the table hasn't been created yet.
    console.error('english_rounds insert failed', err)
    return NextResponse.json({ error: 'not_saved' }, { status: 503 })
  }
  return NextResponse.json({ ok: true })
}
