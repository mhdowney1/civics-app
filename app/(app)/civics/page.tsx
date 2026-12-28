import { auth } from '@clerk/nextjs/server'
import { getServerProgress } from '@/lib/server-progress'
import { getOnboardingState } from '@/lib/server-settings'
import { civicsStats } from '@/lib/civics-stats'
import { CivicsUI } from './civics-ui'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Civics test · Civics Study' }

export default async function CivicsPage() {
  const { userId } = await auth()
  const [progress, settings] = await Promise.all([
    getServerProgress(),
    userId ? getOnboardingState(userId) : Promise.resolve(null),
  ])
  return <CivicsUI stats={civicsStats(progress)} rule6520={settings?.rule6520 ?? false} />
}
