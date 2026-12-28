// Practice sentences for the reading and writing parts of the English test.
//
// USCIS doesn't publish the real sentences, only the vocabulary they use
// (Reading and Writing Vocabulary for the Naturalization Test, rev. 07/14,
// uscis.gov). Every sentence here uses only words from those lists; run
// `node scripts/check-english-sentences.mjs` after editing to prove it.
// Reading sentences are questions, writing sentences are their kind of
// answer, as at the interview. The first FREE_SENTENCES of each are free.

export type EnglishTest = 'reading' | 'writing'

export interface EnglishSentence {
  id: string
  text: string
}

export const FREE_SENTENCES = 5
export const ROUND_SIZE = 3

export const READING_SENTENCES: EnglishSentence[] = [
  { id: 'r1', text: 'Who was the first President?' },
  { id: 'r2', text: 'What is the capital of the United States?' },
  { id: 'r3', text: 'When is Labor Day?' },
  { id: 'r4', text: 'Who lives in the White House?' },
  { id: 'r5', text: 'What are the colors of the American flag?' },
  { id: 'r6', text: 'Who is the Father of Our Country?' },
  { id: 'r7', text: 'What is the largest state?' },
  { id: 'r8', text: 'Why do people want to vote?' },
  { id: 'r9', text: 'Who elects Congress?' },
  { id: 'r10', text: 'What is the Bill of Rights?' },
  { id: 'r11', text: 'How many Senators do we have?' },
  { id: 'r12', text: 'When is Thanksgiving?' },
  { id: 'r13', text: 'What country is north of the United States?' },
  { id: 'r14', text: 'Who is on the dollar bill?' },
  { id: 'r15', text: 'When do we vote for President?' },
]

export const WRITING_SENTENCES: EnglishSentence[] = [
  { id: 'w1', text: 'Washington was the first President.' },
  { id: 'w2', text: 'Washington, D.C. is the capital of the United States.' },
  { id: 'w3', text: 'Labor Day is in September.' },
  { id: 'w4', text: 'The President lives in the White House.' },
  { id: 'w5', text: 'The flag is red, white, and blue.' },
  { id: 'w6', text: 'Alaska is the largest state.' },
  { id: 'w7', text: 'Citizens have the right to vote.' },
  { id: 'w8', text: 'Congress meets in Washington, D.C.' },
  { id: 'w9', text: 'Lincoln was President during the Civil War.' },
  { id: 'w10', text: 'Thanksgiving is in November.' },
  { id: 'w11', text: 'Canada is north of the United States.' },
  { id: 'w12', text: 'California has the most people.' },
  { id: 'w13', text: 'We elect the President in November.' },
  { id: 'w14', text: 'Delaware was the first state.' },
  { id: 'w15', text: 'Adams was the second President.' },
]

export function sentencesFor(test: EnglishTest): EnglishSentence[] {
  return test === 'reading' ? READING_SENTENCES : WRITING_SENTENCES
}

// Spanish meanings for the reading words people can tap. Only words with
// one clear meaning; names, function words and words like "bill" (which
// changes with context) are left out.
export const READING_GLOSSES: Record<string, string> = {
  president: 'el presidente',
  capital: 'la capital',
  congress: 'el Congreso',
  country: 'el país',
  flag: 'la bandera',
  colors: 'los colores',
  state: 'el estado',
  largest: 'el más grande',
  people: 'la gente',
  vote: 'votar',
  want: 'querer',
  elects: 'elige',
  lives: 'vive',
  senators: 'los senadores',
  north: 'el norte',
  dollar: 'el dólar',
  first: 'primero',
  father: 'el padre',
  rights: 'los derechos',
  many: 'muchos',
  who: 'quién',
  what: 'qué',
  when: 'cuándo',
  where: 'dónde',
  why: 'por qué',
  how: 'cómo',
}
