// Sample answers for the writing grader, with the verdict each should get.
// Run: npm run test:english

import { checkWriting } from '../lib/writing-check'
const cases: [string, string, string][] = [
  ['Washington was the first President.', 'Washington was the first President.', 'perfect'],
  ['Washington was the first Presdent', 'Washington was the first President.', 'pass'],
  ['washington was the first president.', 'Washington was the first President.', 'pass'],
  ['Washington was first President.', 'Washington was the first President.', 'pass'],
  ['Lincoln was the first President.', 'Washington was the first President.', 'fail'],
  ['Washington was the first Pres.', 'Washington was the first President.', 'fail'],
  ['Washington was the President.', 'Washington was the first President.', 'fail'],
  ['Washington DC is the capital of the United States.', 'Washington, D.C. is the capital of the United States.', 'pass'],
  ['Washington, D.C. is the capital of the United States.', 'Washington, D.C. is the capital of the United States.', 'perfect'],
  ['Congress meets in Washington, D.C.', 'Congress meets in Washington, D.C.', 'perfect'],
  ['The flag is red, white, and blue.', 'The flag is red, white, and blue.', 'perfect'],
  ['The flag is red white and blue', 'The flag is red, white, and blue.', 'pass'],
  ['Washington', 'Washington was the first President.', 'fail'],
  ['Thanksgiving is in Novmber.', 'Thanksgiving is in November.', 'pass'],
  ['Wsahngtn wsa teh frist Prsednt.', 'Washington was the first President.', 'fail'],
]
let fails = 0
for (const [input, target, want] of cases) {
  const r = checkWriting(input, target)
  const ok = r.verdict === want
  if (!ok) fails++
  console.log(ok ? 'ok  ' : 'FAIL', want.padEnd(7), r.verdict.padEnd(7), JSON.stringify(input), r.issues.map((x) => `${x.kind}:${x.written}>${x.expected}`).join(' '))
}
process.exit(fails ? 1 : 0)
