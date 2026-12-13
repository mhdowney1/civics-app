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
