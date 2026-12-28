import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { QUESTIONS, STARRED_QUESTIONS, shuffle } from '@/lib/questions'
import { getOnboardingState } from '@/lib/server-settings'
import { MOCK_MODES, isMockMode, type MockMode } from '@/lib/mock-modes'
import { getTestAccess, stampFreeTestUsed } from '@/lib/server-access'
import { isExpressCheckoutEnabled } from '@/lib/express-checkout'
import { MockTest } from '../mock-test'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Mock test · Civics Study' }

// The mock interview itself. /test is the screen before it, where the
// test type is picked; ?mode= overrides the 65/20 setting for this run.
export default async function TestRunPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string }>
}) {
  const [{ userId }, params] = await Promise.all([auth(), searchParams])
  if (!userId) redirect('/sign-in')

  const { access, freeRemaining } = await getTestAccess(userId)

  if (!access && !freeRemaining) {
    redirect('/billing')
  }

  if (!access && freeRemaining) {
    await stampFreeTestUsed(userId)
  }

  // A free user taking their one free test sees the buy sheet on the result
  // screen, instead of a redirect to /billing when they try another.
  const paywall = !access ? { expressEnabled: await isExpressCheckoutEnabled(userId) } : null

  const settings = await getOnboardingState(userId)
  const mode: MockMode = isMockMode(params.mode)
    ? params.mode
    : settings.rule6520 ? '6520' : 'standard'
  const pool = mode === '6520' ? STARRED_QUESTIONS : QUESTIONS
  const sample = shuffle(pool).slice(0, MOCK_MODES[mode].questions)
  return <MockTest questions={sample} mode={mode} zip={settings.zip} paywall={paywall} />
}
