import 'server-only'
import { createHmac, timingSafeEqual } from 'node:crypto'
import { eq } from 'drizzle-orm'
import { db } from '@/db/client'
import { usersMeta } from '@/db/schema'
import { sendEmail } from '@/lib/email'

const SITE = 'https://civicsstudy.com'

// A reminder that is this late is dropped instead of sent.
export const MAX_REMINDER_DELAY_MS = 3 * 24 * 60 * 60 * 1000

// US law requires an unsubscribe link and a postal address in these emails,
// so nothing is sent until both can be included.
export function remindersConfigured(): boolean {
  return Boolean(process.env.UNSUBSCRIBE_SECRET && process.env.EMAIL_POSTAL_ADDRESS)
}

function unsubscribeToken(userId: string): string {
  return createHmac('sha256', process.env.UNSUBSCRIBE_SECRET!)
    .update(`unsubscribe:${userId}`)
    .digest('base64url')
}

export function isValidUnsubscribe(userId: string, token: string): boolean {
  if (!process.env.UNSUBSCRIBE_SECRET || !userId) return false
  const expected = Buffer.from(unsubscribeToken(userId))
  const given = Buffer.from(token)
  return expected.length === given.length && timingSafeEqual(expected, given)
}

export async function stopReminders(userId: string): Promise<void> {
  await db
    .update(usersMeta)
    .set({ remindersStoppedAt: new Date() })
    .where(eq(usersMeta.userId, userId))
}

// Sends one reminder with its unsubscribe link and postal address. Returns
// whether it was accepted for sending.
export async function sendReminder(
  user: { userId: string; email: string },
  subject: string,
  render: (footer: { unsubscribeUrl: string; postalAddress: string }) => string,
): Promise<boolean> {
  if (!remindersConfigured() || !user.email) return false
  const query = new URLSearchParams({ u: user.userId, t: unsubscribeToken(user.userId) })
  return sendEmail(
    user.email,
    subject,
    render({
      unsubscribeUrl: `${SITE}/unsubscribe?${query}`,
      postalAddress: process.env.EMAIL_POSTAL_ADDRESS!,
    }),
    {
      // Adds the Unsubscribe button in Gmail, Apple Mail and others.
      headers: {
        'List-Unsubscribe': `<${SITE}/api/unsubscribe?${query}>`,
        'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
      },
    },
  )
}
