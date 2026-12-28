import { auth, currentUser } from '@clerk/nextjs/server'
import { getServerProgress } from '@/lib/server-progress'
import { getRecentTests } from '@/lib/server-tests'
import { hasAccess, isPaid } from '@/lib/server-access'
import { getServerStreak } from '@/lib/server-streak'
import { getInterviewDate } from '@/lib/server-interview'
import { getOnboardingState } from '@/lib/server-settings'
import { civicsStats } from '@/lib/civics-stats'
import { DashboardUI } from './dashboard-ui'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Dashboard · Civics Study' }

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ paid?: string }>
}) {
  const [{ userId }, { paid: paidParam }] = await Promise.all([auth(), searchParams])
  const [user, progress, paid, access, recentTests, streak, interviewDate, onboarding] = await Promise.all([
    currentUser(),
    getServerProgress(),
    userId ? isPaid(userId) : Promise.resolve(false),
    userId ? hasAccess(userId) : Promise.resolve(false),
    getRecentTests(1),
    userId ? getServerStreak(userId) : Promise.resolve({ streak: 0, lastStudied: null, lastStudiedAt: null }),
    userId ? getInterviewDate(userId) : Promise.resolve(null),
    userId ? getOnboardingState(userId) : Promise.resolve(null),
  ])

  const stats = civicsStats(progress)

  return (
    <DashboardUI
      firstName={user?.firstName ?? user?.username ?? 'there'}
      stats={stats}
      paid={paid}
      access={access}
      paidParam={paidParam === '1'}
      needsSetup={paid && !onboarding?.onboardedAt}
      lastTest={recentTests[0] ?? null}
      streak={streak.streak}
      lastStudiedAt={streak.lastStudiedAt}
      interviewDate={interviewDate}
    />
  )
}
