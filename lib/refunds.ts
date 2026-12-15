import 'server-only'
import type Stripe from 'stripe'
import { and, eq } from 'drizzle-orm'
import { db } from '@/db/client'
import { payments } from '@/db/schema'
import { getPostHogClient } from '@/lib/posthog-server'

// A fully refunded purchase takes the account back to the free version.
// Partial refunds (a goodwill discount, for example) keep access. Safe to
// call more than once: only a row that is still `paid` changes.
export async function revokeRefundedAccess(charge: Stripe.Charge): Promise<string | null> {
  if (!charge.refunded) return null
  const paymentIntentId =
    typeof charge.payment_intent === 'string' ? charge.payment_intent : charge.payment_intent?.id
  if (!paymentIntentId) return null

  const rows = await db
    .update(payments)
    .set({ status: 'refunded' })
    .where(and(eq(payments.stripePaymentIntentId, paymentIntentId), eq(payments.status, 'paid')))
    .returning({ userId: payments.userId })
  const userId = rows[0]?.userId ?? null

  if (userId) {
    getPostHogClient().capture({
      distinctId: userId,
      event: 'payment_refunded',
      properties: { amount_cents: charge.amount_refunded, payment_intent: paymentIntentId },
    })
  }
  return userId
}
