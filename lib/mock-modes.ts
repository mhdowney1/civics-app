// Mock interview formats.
// - standard: up to 20 of the 128 questions, 12 correct to pass.
// - 6520: for applicants 65+ with a green card for 20+ years. 10 of the 20
//   starred questions, 6 correct to pass.
export const MOCK_MODES = {
  standard: { questions: 20, pass: 12 },
  '6520': { questions: 10, pass: 6 },
} as const

export type MockMode = keyof typeof MOCK_MODES

export function isMockMode(value: unknown): value is MockMode {
  return value === 'standard' || value === '6520'
}

// Like the real interview, a mock ends as soon as the result is settled: at
// the pass mark, or once so many are wrong that the pass mark is out of reach
// (9 wrong in standard, 5 in 65/20).
export function wrongToFail(mode: MockMode): number {
  const { questions, pass } = MOCK_MODES[mode]
  return questions - pass + 1
}

export function isMockOver(mode: MockMode, right: number, wrong: number): boolean {
  return right >= MOCK_MODES[mode].pass || wrong >= wrongToFail(mode)
}
