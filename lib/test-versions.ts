// The two versions of the naturalization civics test, from uscis.gov (Study
// for the Test; Policy Manual Vol. 12, Part E, Ch. 2; Policy Alert
// PA-2025-24). Which one you take depends only on when your Form N-400 was
// filed, not on your interview date.

export const CUTOFF_ISO = '2025-10-20'
export const VERIFIED_ON = '2026-12-28'

export const TEST_VERSIONS = {
  '2008': { bank: 100, asked: 10, pass: 6, failAt: 5 },
  '2025': { bank: 128, asked: 20, pass: 12, failAt: 9 },
} as const

// Both versions: 10 questions from a separate list of 20, 6 right to pass,
// and the test may be taken in your own language.
export const RULE_6520 = { bank: 20, asked: 10, pass: 6 } as const

export type TestVersion = keyof typeof TEST_VERSIONS

export const WHICH_TEST_PATHS = { en: '/which-civics-test', es: '/es/que-examen-civico' } as const

export const USCIS_STUDY_URL = 'https://www.uscis.gov/citizenship/find-study-materials-and-resources/study-for-the-test'
