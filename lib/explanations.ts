import explanations from '@/data/explanations.json'

// Plain-English explanation of each civics question, shown on its public page.
export function getExplanation(id: number): string | undefined {
  return (explanations as Record<string, string>)[String(id)]
}
