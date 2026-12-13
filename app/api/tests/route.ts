import { auth } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'
import { eq, desc } from 'drizzle-orm'
import { db } from '@/db/client'
import { mockTests } from '@/db/schema'
import { MOCK_MODES, isMockMode } from '@/lib/mock-modes'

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
      takenAt: r.takenAt.toISOString(),
    })),
  )
}

export async function POST(req: Request) {
  const { userId } = await auth()
  if (!userId) {
    return NextResponse.json({ error: 'unauthenticated' }, { status: 401 })
  }

  let body: { score: unknown; total: unknown; mode?: unknown }
  try {
    body = (await req.json()) as { score: unknown; total: unknown; mode?: unknown }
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

  await db.insert(mockTests).values({
    userId,
    score,
    total,
    passed: score >= MOCK_MODES[mode].pass,
    mode,
  })

  return NextResponse.json({ ok: true })
}
