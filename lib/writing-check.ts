// Grades a typed writing-test answer against the sentence that was read out.
//
// Follows the USCIS Policy Manual (Vol. 12, Part E, Ch. 2, "Writing Test"):
// the answer passes if it conveys the meaning. Spelling, capitalization,
// punctuation and grammar errors, and omitted short words, are acceptable.
// Writing a different word, abbreviating a word, or writing only one or
// two words fails.

export type IssueKind =
  | 'capital' // right word, wrong capitals (acceptable)
  | 'spelling' // close misspelling (acceptable)
  | 'shortWord' // a short word left out (acceptable)
  | 'extra' // an added word (acceptable)
  | 'punctuation' // missing end mark, comma or the periods in D.C. (acceptable)
  | 'missing' // a content word left out (fails)
  | 'wrong' // a different word (fails)
  | 'abbreviation' // a shortened word (fails)

export const SERIOUS: ReadonlySet<IssueKind> = new Set(['missing', 'wrong', 'abbreviation'])

export interface WordResult {
  /** What the person wrote, or null where a word is missing. */
  written: string | null
  /** The word from the sentence, or null for an extra word. */
  expected: string | null
  issue: IssueKind | null
}

export interface WritingResult {
  verdict: 'perfect' | 'pass' | 'fail'
  words: WordResult[]
  /** Issues in sentence order, one per kind and word. */
  issues: { kind: IssueKind; written: string | null; expected: string | null }[]
}

const SHORT_WORDS = new Set(['a', 'an', 'the', 'of', 'in', 'on', 'to', 'for', 'and', 'is', 'was', 'are'])

// Strips punctuation around a word but keeps the periods inside D.C. or U.S.
function core(token: string): string {
  return token.replace(/^[^\p{L}\p{N}]+/u, '').replace(/[,?!;:]+$/u, '').replace(/(?<![A-Z])\.$/u, '')
}

function letters(word: string): string {
  return word.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')
}

function distance(a: string, b: string): number {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)])
  for (let j = 1; j <= b.length; j++) dp[0][j] = j
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      )
    }
  }
  return dp[a.length][b.length]
}

type Pair = 'same' | 'capital' | 'punctuation' | 'spelling' | 'abbreviation' | 'wrong'

function compare(written: string, expected: string): Pair {
  if (written === expected) return 'same'
  const w = letters(written)
  const e = letters(expected)
  if (written.toLowerCase() === expected.toLowerCase()) return 'capital'
  if (w === e) return written.replace(/\./g, '') === expected.replace(/\./g, '') ? 'punctuation' : 'capital'
  // "Pres." or "Wash" for a longer word.
  if (w.length >= 2 && w.length < e.length - 1 && e.startsWith(w) && (written.endsWith('.') || w.length <= 4)) {
    return 'abbreviation'
  }
  const tolerance = e.length <= 4 ? 1 : e.length <= 8 ? 2 : 3
  return distance(w, e) <= tolerance ? 'spelling' : 'wrong'
}

const COST: Record<Pair, number> = { same: 0, capital: 0.1, punctuation: 0.1, spelling: 1, abbreviation: 2.5, wrong: 3 }

export function checkWriting(input: string, sentence: string): WritingResult {
  const written = input.trim().split(/\s+/).filter(Boolean)
  const expected = sentence.split(/\s+/)
  const wCore = written.map(core)
  const eCore = expected.map(core)
  const n = wCore.length
  const m = eCore.length

  // Align the two word lists (edit distance over words).
  const cost: number[][] = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0))
  const skipExpected = (j: number) => (SHORT_WORDS.has(eCore[j].toLowerCase()) ? 1 : 2)
  for (let i = 1; i <= n; i++) cost[i][0] = cost[i - 1][0] + 1.5
  for (let j = 1; j <= m; j++) cost[0][j] = cost[0][j - 1] + skipExpected(j - 1)
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      cost[i][j] = Math.min(
        cost[i - 1][j - 1] + COST[compare(wCore[i - 1], eCore[j - 1])],
        cost[i - 1][j] + 1.5,
        cost[i][j - 1] + skipExpected(j - 1),
      )
    }
  }

  const words: WordResult[] = []
  let i = n
  let j = m
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0) {
      const pair = compare(wCore[i - 1], eCore[j - 1])
      if (cost[i][j] === cost[i - 1][j - 1] + COST[pair]) {
        words.unshift({
          written: written[i - 1],
          expected: expected[j - 1],
          issue: pair === 'same' ? null : pair,
        })
        i--
        j--
        continue
      }
    }
    if (j > 0 && cost[i][j] === cost[i][j - 1] + skipExpected(j - 1)) {
      const short = SHORT_WORDS.has(eCore[j - 1].toLowerCase())
      words.unshift({ written: null, expected: expected[j - 1], issue: short ? 'shortWord' : 'missing' })
      j--
    } else {
      words.unshift({ written: written[i - 1], expected: null, issue: 'extra' })
      i--
    }
  }

  const issues: WritingResult['issues'] = words
    .filter((w) => w.issue)
    .map((w) => ({ kind: w.issue!, written: w.written, expected: w.expected }))

  // The end mark is checked once, on the last word.
  const endMark = sentence.trim().slice(-1)
  const lastWritten = written[written.length - 1] ?? ''
  if (/[.?]/.test(endMark) && !lastWritten.endsWith(endMark) && !issues.some((x) => x.kind === 'punctuation')) {
    issues.push({ kind: 'punctuation', written: null, expected: endMark })
  }

  const contentWords = eCore.filter((w) => !SHORT_WORDS.has(w.toLowerCase())).length
  const serious = issues.some((x) => SERIOUS.has(x.kind))
  // Too few words, or so many misspellings the sentence is hard to follow.
  const tooFew = written.length <= 2 && contentWords > 2
  const spellingCount = issues.filter((x) => x.kind === 'spelling').length
  const unclear = spellingCount > Math.max(1, Math.floor(contentWords / 2))

  const verdict = serious || tooFew || unclear ? 'fail' : issues.length === 0 ? 'perfect' : 'pass'
  return { verdict, words, issues }
}
