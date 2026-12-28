import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { hasAccess } from '@/lib/server-access'
import { ReadingPractice } from './reading-practice'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Reading test · Civics Study' }

export default async function ReadingPage() {
  const { userId } = await auth()
  if (!userId) redirect('/sign-in')
  return <ReadingPractice paid={await hasAccess(userId)} />
}
