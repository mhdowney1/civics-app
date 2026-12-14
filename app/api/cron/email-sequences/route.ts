import { NextResponse } from 'next/server'
import { and, eq, gt, inArray, isNull, lte } from 'drizzle-orm'
import { db } from '@/db/client'
import { emailSequences, mockTests, payments, usersMeta } from '@/db/schema'
import { nudgeEmail, studyTipEmail } from '@/lib/email'
import { isCronRequest } from '@/lib/cron-auth'
import { MAX_REMINDER_DELAY_MS, remindersConfigured, sendReminder } from '@/lib/reminders'

// Runs daily via Vercel Cron. Sends the reminders that are due.
export async function GET(req: Request) {
  if (!isCronRequest(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  if (!remindersConfigured()) {
    return NextResponse.json({ sent: 0, skipped: 'not configured' })
  }

  const now = new Date()
  const due = await db
    .select({
      id: emailSequences.id,
      type: emailSequences.type,
      userId: usersMeta.userId,
      email: usersMeta.email,
      firstName: usersMeta.firstName,
    })
    .from(emailSequences)
    .innerJoin(usersMeta, eq(usersMeta.userId, emailSequences.userId))
    .where(
      and(
        isNull(emailSequences.sentAt),
        isNull(usersMeta.remindersStoppedAt),
        lte(emailSequences.scheduledFor, now),
        gt(emailSequences.scheduledFor, new Date(now.getTime() - MAX_REMINDER_DELAY_MS)),
        inArray(emailSequences.type, ['nudge', 'study_tip']),
      ),
    )
    .orderBy(emailSequences.scheduledFor)
    .limit(100)

  if (due.length === 0) return NextResponse.json({ sent: 0 })

  const userIds = [...new Set(due.map((row) => row.userId))]
  const [paidRows, testRows] = await Promise.all([
    db
      .select({ userId: payments.userId })
      .from(payments)
      .where(and(inArray(payments.userId, userIds), eq(payments.status, 'paid'))),
    db
      .selectDistinct({ userId: mockTests.userId })
      .from(mockTests)
      .where(inArray(mockTests.userId, userIds)),
  ])
  const paid = new Set(paidRows.map((row) => row.userId))
  const tested = new Set(testRows.map((row) => row.userId))

  let sent = 0
  for (const row of due) {
    // The nudge offers a free first mock test, so it's only for people who
    // haven't taken one or paid.
    if (row.type === 'nudge' && (paid.has(row.userId) || tested.has(row.userId))) continue

    const ok =
      row.type === 'nudge'
        ? await sendReminder(row, 'Have you tried the mock test yet?', (footer) =>
            nudgeEmail(row.firstName, footer),
          )
        : await sendReminder(row, 'A few tips to help you pass the civics test', (footer) =>
            studyTipEmail(row.firstName, footer, paid.has(row.userId)),
          )
    // Not marked as sent if it failed, so tomorrow's run tries again.
    if (!ok) continue
    await db.update(emailSequences).set({ sentAt: new Date() }).where(eq(emailSequences.id, row.id))
    sent++
  }

  return NextResponse.json({ sent })
}
