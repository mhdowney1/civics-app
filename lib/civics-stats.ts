import { CATEGORIES, type CategoryName, type ProgressRecord } from './types'
import { QUESTIONS, STARRED_QUESTIONS, TOTAL_QUESTIONS } from './questions'

export interface CategoryStat {
  name: CategoryName
  total: number
  confident: number
}

export interface CivicsStats {
  total: number
  studied: number
  confident: number
  needsPractice: number
  unseen: number
  starred: number
  categories: CategoryStat[]
}

// Progress on the 128 civics questions, for the hub and the Civics page.
export function civicsStats(progress: ProgressRecord[]): CivicsStats {
  const byId = new Map(progress.map((p) => [p.questionId, p.status]))
  const confident = QUESTIONS.filter((q) => byId.get(q.id) === 'confident').length
  const needsPractice = QUESTIONS.filter((q) => byId.get(q.id) === 'needs_practice').length
  return {
    total: TOTAL_QUESTIONS,
    studied: confident + needsPractice,
    confident,
    needsPractice,
    unseen: TOTAL_QUESTIONS - confident - needsPractice,
    starred: STARRED_QUESTIONS.length,
    categories: CATEGORIES.map((name) => {
      const qs = QUESTIONS.filter((q) => q.category === name)
      return {
        name,
        total: qs.length,
        confident: qs.filter((q) => byId.get(q.id) === 'confident').length,
      }
    }),
  }
}
