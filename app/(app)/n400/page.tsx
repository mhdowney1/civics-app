import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { hasAccess } from '@/lib/server-access'
import { N400Practice } from './n400-practice'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'N-400 questions · Civics Study' }

export default async function N400Page() {
  const { userId } = await auth()
  if (!userId) redirect('/sign-in')
  return <N400Practice paid={await hasAccess(userId)} />
}
