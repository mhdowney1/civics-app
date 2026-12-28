import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { hasAccess } from '@/lib/server-access'
import { WritingPractice } from './writing-practice'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Writing test · Civics Study' }

export default async function WritingPage() {
  const { userId } = await auth()
  if (!userId) redirect('/sign-in')
  return <WritingPractice paid={await hasAccess(userId)} />
}
