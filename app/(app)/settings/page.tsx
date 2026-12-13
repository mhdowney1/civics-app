import { auth, currentUser } from '@clerk/nextjs/server'
import { getUserSettings, getOnboardingState } from '@/lib/server-settings'
import { getInterviewDate } from '@/lib/server-interview'
import { SettingsUI } from './settings-ui'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Settings · Civics Study' }

export default async function SettingsPage() {
  const { userId } = await auth()
  if (!userId) return null

  const [settings, onboarding, interviewDate, user] = await Promise.all([
    getUserSettings(userId),
    getOnboardingState(userId),
    getInterviewDate(userId),
    currentUser(),
  ])

  const userEmail = user?.emailAddresses?.[0]?.emailAddress ?? ''

  return (
    <SettingsUI
      zip={settings.zip}
      dailyGoal={settings.dailyGoal}
      fontSize={settings.fontSize}
      rule6520={onboarding.rule6520}
      interviewDate={interviewDate}
      userEmail={userEmail}
    />
  )
}
