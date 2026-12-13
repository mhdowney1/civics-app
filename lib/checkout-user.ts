import 'server-only'
import type Stripe from 'stripe'
import { and, eq, isNull, sql } from 'drizzle-orm'
import { clerkClient } from '@clerk/nextjs/server'
import { db } from '@/db/client'
import { checkoutClaims, usersMeta } from '@/db/schema'
import { generateReferralCode } from '@/lib/referral-code'

export type CheckoutUser = {
  userId: string
  // True when this checkout created the Clerk account (so the buyer can be
  // signed in automatically). False when the email already had an account.
  createdUser: boolean
}

// Works out which Clerk user a paid Checkout Session belongs to.
// - Signed-in checkout: the userId is in the session metadata.
// - Pay-first (guest) checkout: find the Clerk user for the email Stripe
//   collected, or create one, and remember the answer in `checkout_claims`
//   so every later call (webhook retries, the return page) agrees.
// Only call this for sessions that are already paid.
export async function resolveCheckoutUser(
  session: Stripe.Checkout.Session,
): Promise<CheckoutUser | null> {
  const metadataUserId = session.metadata?.userId
  if (metadataUserId) return { userId: metadataUserId, createdUser: false }

  const existingClaim = await getClaim(session.id)
  if (existingClaim) return existingClaim

  const email = session.customer_details?.email?.trim().toLowerCase()
  if (!email) return null
  const firstName = firstNameFrom(session.customer_details?.name)

  const clerk = await clerkClient()
  let userId = await findUserIdByEmail(email)
  let createdUser = false
  if (!userId) {
    try {
      const user = await clerk.users.createUser({
        emailAddress: [email],
        ...(firstName && { firstName }),
        skipPasswordRequirement: true,
        publicMetadata: { source: 'checkout' },
      })
      userId = user.id
      createdUser = true
    } catch {
      // Most likely a concurrent call (webhook vs return page) created the
      // same user a moment ago. Use that account instead.
      userId = await findUserIdByEmail(email)
    }
  }
  if (!userId) return null

  await ensureUsersMetaRow({
    userId,
    email,
    firstName,
    zip: session.customer_details?.address?.postal_code ?? null,
  })

  await db
    .insert(checkoutClaims)
    .values({ stripeSessionId: session.id, userId, createdUser })
    .onConflictDoNothing()

  // If another call won the race, its row is the source of truth.
  return (await getClaim(session.id)) ?? { userId, createdUser }
}

// Marks the claim's one-time sign-in ticket as issued. Returns true only for
// the single call that flips it, and only for accounts this checkout created.
export async function takeSignInTicket(stripeSessionId: string): Promise<boolean> {
  const rows = await db
    .update(checkoutClaims)
    .set({ ticketIssuedAt: new Date() })
    .where(
      and(
        eq(checkoutClaims.stripeSessionId, stripeSessionId),
        eq(checkoutClaims.createdUser, true),
        isNull(checkoutClaims.ticketIssuedAt),
      ),
    )
    .returning({ id: checkoutClaims.stripeSessionId })
  return rows.length > 0
}

async function getClaim(stripeSessionId: string): Promise<CheckoutUser | null> {
  const rows = await db
    .select({ userId: checkoutClaims.userId, createdUser: checkoutClaims.createdUser })
    .from(checkoutClaims)
    .where(eq(checkoutClaims.stripeSessionId, stripeSessionId))
    .limit(1)
  return rows[0] ?? null
}

async function findUserIdByEmail(email: string): Promise<string | null> {
  const clerk = await clerkClient()
  const list = await clerk.users.getUserList({ emailAddress: [email], limit: 1 })
  return list.data[0]?.id ?? null
}

// The Clerk `user.created` webhook also creates this row, but it can arrive
// after fulfilment, and the receipt email needs it now.
async function ensureUsersMetaRow(input: {
  userId: string
  email: string
  firstName: string | null
  zip: string | null
}) {
  const zip = input.zip && /^\d{5}$/.test(input.zip) ? input.zip : null
  await db
    .insert(usersMeta)
    .values({
      userId: input.userId,
      email: input.email,
      firstName: input.firstName,
      referralCode: generateReferralCode(),
      zip,
    })
    .onConflictDoUpdate({
      target: usersMeta.userId,
      set: {
        email: sql`COALESCE(NULLIF(${usersMeta.email}, ''), EXCLUDED.email)`,
        zip: sql`COALESCE(${usersMeta.zip}, EXCLUDED.zip)`,
      },
    })
}

function firstNameFrom(name: string | null | undefined): string | null {
  const first = name?.trim().split(/\s+/)[0]
  return first ? first.slice(0, 50) : null
}
