import 'server-only'
import { eq } from 'drizzle-orm'
import { currentUser } from '@clerk/nextjs/server'
import { db } from '@/db/client'
import { usersMeta } from '@/db/schema'
import { generateReferralCode } from '@/lib/referral-code'

export interface UserSettings {
  zip: string | null
  dailyGoal: number | null
  fontSize: string | null
}

export interface OnboardingState {
  zip: string | null
  interviewDate: string | null
  rule6520: boolean
  onboardedAt: Date | null
}

// The Clerk `user.created` webhook normally creates this row, but it can lag
// behind a brand-new sign-up. Settings writes are UPDATEs, so make sure the
// row exists first or they would silently do nothing.
export async function ensureUsersMeta(userId: string): Promise<void> {
  const existing = await db
    .select({ id: usersMeta.id })
    .from(usersMeta)
    .where(eq(usersMeta.userId, userId))
    .limit(1)
  if (existing[0]) return
  const user = await currentUser()
  await db
    .insert(usersMeta)
    .values({
      userId,
      email: user?.primaryEmailAddress?.emailAddress ?? user?.emailAddresses?.[0]?.emailAddress ?? '',
      firstName: user?.firstName ?? null,
      referralCode: generateReferralCode(),
    })
    .onConflictDoNothing()
}

export async function getOnboardingState(userId: string): Promise<OnboardingState> {
  const rows = await db
    .select({
      zip: usersMeta.zip,
      interviewDate: usersMeta.interviewDate,
      rule6520: usersMeta.rule6520,
      onboardedAt: usersMeta.onboardedAt,
    })
    .from(usersMeta)
    .where(eq(usersMeta.userId, userId))
    .limit(1)
  return rows[0] ?? { zip: null, interviewDate: null, rule6520: false, onboardedAt: null }
}

export async function getUserSettings(userId: string): Promise<UserSettings> {
  const rows = await db
    .select({ zip: usersMeta.zip, dailyGoal: usersMeta.dailyGoal, fontSize: usersMeta.fontSize })
    .from(usersMeta)
    .where(eq(usersMeta.userId, userId))
    .limit(1)
  return rows[0] ?? { zip: null, dailyGoal: null, fontSize: null }
}
