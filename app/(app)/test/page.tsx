import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { getOnboardingState } from '@/lib/server-settings'
import { getRecentTests } from '@/lib/server-tests'
import { TOTAL_QUESTIONS } from '@/lib/questions'
import { TestIntro } from './test-intro'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Mock test · Civics Study' }

// The Mock test tab: the rules, the test type and recent results. Starting
// goes to /test/run, which is where the free test is counted.
export default async function TestPage() {
  const { userId } = await auth()
  if (!userId) redirect('/sign-in')
  const [settings, recentTests] = await Promise.all([
    getOnboardingState(userId),
    getRecentTests(3),
  ])
  return (
    <TestIntro
      defaultMode={settings.rule6520 ? '6520' : 'standard'}
      recentTests={recentTests}
      totalQuestions={TOTAL_QUESTIONS}
    />
  )
}
