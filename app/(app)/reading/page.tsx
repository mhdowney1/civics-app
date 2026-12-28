import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { hasAccess } from '@/lib/server-access'
import { getEnglishHistory } from '@/lib/server-english'
import { ReadingPractice } from './reading-practice'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Reading test · Civics Study' }

export default async function ReadingPage() {
  const { userId } = await auth()
  if (!userId) redirect('/sign-in')
  const [paid, history] = await Promise.all([hasAccess(userId), getEnglishHistory('reading')])
  return <ReadingPractice paid={paid} recent={history.rounds.slice(0, 3)} saved={history.done.reading} />
}
