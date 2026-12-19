import { auth } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'
import { eq, desc, sql } from 'drizzle-orm'
import { db } from '@/db/client'
import { mockTests, progress } from '@/db/schema'
import { MOCK_MODES, isMockMode } from '@/lib/mock-modes'
import { TOTAL_QUESTIONS } from '@/lib/questions'

export const runtime = 'nodejs'

export async function GET() {
  const { userId } = await auth()
  if (!userId) {
    return NextResponse.json({ error: 'unauthenticated' }, { status: 401 })
  }

  const rows = await db
    .select()
    .from(mockTests)
    .where(eq(mockTests.userId, userId))
    .orderBy(desc(mockTests.takenAt))

  return NextResponse.json(
    rows.map((r) => ({
      id: r.id,
      score: r.score,
      total: r.total,
      passed: r.passed,
      mode: r.mode,
      missedQuestionIds: r.missedQuestionIds,
      takenAt: r.takenAt.toISOString(),
    })),
  )
}

export async function POST(req: Request) {
  const { userId } = await auth()
  if (!userId) {
    return NextResponse.json({ error: 'unauthenticated' }, { status: 401 })
  }

  let body: { score: unknown; total: unknown; mode?: unknown; missedQuestionIds?: unknown }
  try {
    body = (await req.json()) as typeof body
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 })
  }

  const mode = body.mode === undefined ? 'standard' : body.mode
  if (!isMockMode(mode)) {
    return NextResponse.json({ error: 'invalid_mode' }, { status: 400 })
  }
  const score = Number(body.score)
  const total = Number(body.total)
  if (
    !Number.isInteger(score) ||
    !Number.isInteger(total) ||
    score < 0 ||
    total < 1 ||
    score > total
  ) {
    return NextResponse.json({ error: 'invalid_body' }, { status: 400 })
  }

  // Optional, so a tab still running the previous version can save its test.
  let missedQuestionIds: number[] | null = null
  if (body.missedQuestionIds !== undefined) {
    const ids = body.missedQuestionIds
    const valid =
      Array.isArray(ids) &&
      ids.length === total - score &&
      new Set(ids).size === ids.length &&
      ids.every((id) => Number.isInteger(id) && id >= 1 && id <= TOTAL_QUESTIONS)
    if (!valid) {
      return NextResponse.json({ error: 'invalid_missed_questions' }, { status: 400 })
    }
    missedQuestionIds = ids as number[]
  }

  await db.insert(mockTests).values({
    userId,
    score,
    total,
    passed: score >= MOCK_MODES[mode].pass,
    mode,
    missedQuestionIds,
  })

  // A question missed in a mock goes back on the "needs practice" list, the
  // same as marking it missed while studying.
  if (missedQuestionIds && missedQuestionIds.length > 0) {
    const now = new Date()
    await db
      .insert(progress)
      .values(
        missedQuestionIds.map((questionId) => ({
          userId,
          questionId,
          status: 'needs_practice',
          timesIncorrect: 1,
          lastReviewed: now,
        })),
      )
      .onConflictDoUpdate({
        target: [progress.userId, progress.questionId],
        set: {
          status: 'needs_practice',
          timesIncorrect: sql`${progress.timesIncorrect} + 1`,
          lastReviewed: now,
        },
      })
  }

  return NextResponse.json({ ok: true })
}
