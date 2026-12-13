import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { auth } from '@clerk/nextjs/server'
import { getOnboardingState } from '@/lib/server-settings'
import { OnboardingFlow } from './onboarding-flow'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Set up · Civics Study', robots: { index: false } }

// Three quick questions after purchase: where you live (for the location
// questions), when your interview is (for pacing) and the 65/20 rule.
export default async function OnboardingPage() {
  const { userId } = await auth()
  if (!userId) redirect('/sign-in?redirect_url=/onboarding')

  const state = await getOnboardingState(userId)
  // Prefill the ZIP: the account's (set from the Stripe billing ZIP at
  // purchase), else Vercel's IP-based guess.
  const ipZip = (await headers()).get('x-vercel-ip-postal-code')
  const guessedZip = ipZip && /^\d{5}$/.test(ipZip) ? ipZip : null
  const initialZip = state.zip ?? guessedZip ?? ''
  const zipSource = state.zip ? 'account' : guessedZip ? 'location' : 'none'

  return (
    <OnboardingFlow
      initialZip={initialZip}
      zipSource={zipSource}
      initialDate={state.interviewDate}
      initialRule6520={state.rule6520}
    />
  )
}
