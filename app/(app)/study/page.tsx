import { redirect } from 'next/navigation'
import { auth } from '@clerk/nextjs/server'
import {
  QUESTIONS,
  STARRED_QUESTIONS,
  getByCategory,
  shuffle,
} from '@/lib/questions'
import { CATEGORIES, type CategoryName, type Question } from '@/lib/types'
import { getServerProgress } from '@/lib/server-progress'
import { StudySession } from './study-session'

type SearchParams = Promise<{
  mode?: string
  category?: string
}>

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Study · Civics Study' }

export default async function StudyPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const [{ userId }, params] = await Promise.all([auth(), searchParams])
  const isSignedIn = Boolean(userId)
  const mode = params.mode
  const category = params.category

  let pool: Question[] = []
  let resolvedCategory: CategoryName | undefined

  if (mode === 'starred') {
    pool = STARRED_QUESTIONS
  } else if (mode === 'weak' || mode === 'unseen' || mode === 'mix') {
    const progress = await getServerProgress()
    const status = new Map(progress.map((p) => [p.questionId, p.status]))
    // weak: ones marked as missed. unseen: never answered. mix: both, so
    // "Keep studying" covers everything not yet confident.
    pool = QUESTIONS.filter((q) => {
      const s = status.get(q.id) ?? 'unseen'
      if (mode === 'weak') return s === 'needs_practice'
      if (mode === 'unseen') return s === 'unseen'
      return s !== 'confident'
    })
    if (pool.length === 0) {
      // Everything is confident: "Keep studying" reviews the full set.
      if (mode === 'mix') pool = QUESTIONS
      else redirect('/civics')
    }
  } else if (category) {
    const cat = CATEGORIES.find((c) => c === category) as
      | CategoryName
      | undefined
    if (!cat) redirect('/civics')
    resolvedCategory = cat!
    pool = getByCategory(cat!)
  } else {
    pool = QUESTIONS
  }

  const session = shuffle(pool)

  return (
    <StudySession
      initialQuestions={session}
      mode={mode ?? (category ? 'category' : 'all')}
      category={resolvedCategory}
      isSignedIn={isSignedIn}
    />
  )
}
