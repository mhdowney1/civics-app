import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { QUESTIONS } from '@/lib/questions'
import { getServerProgress } from '@/lib/server-progress'
import { hasAccess } from '@/lib/server-access'
import { getEnglishHistory } from '@/lib/server-english'
import { ProgressView } from './progress-view'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Progress · Civics Study' }

export default async function ProgressPage() {
  const { userId } = await auth()
  if (!userId) redirect('/sign-in')

  if (!(await hasAccess(userId))) {
    redirect('/billing')
  }

  const [progress, english] = await Promise.all([getServerProgress(), getEnglishHistory()])
  return <ProgressView questions={QUESTIONS} initialProgress={progress} englishRounds={english.rounds.slice(0, 10)} />
}
