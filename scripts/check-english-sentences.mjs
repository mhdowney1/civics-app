// Checks that every practice sentence in lib/english-test.ts uses only words
// from the USCIS reading or writing vocabulary list (rev. 07/14).
// Run: node scripts/check-english-sentences.mjs
import { readFileSync } from 'node:fs'

const READING = `Abraham Lincoln; George Washington; American flag; Bill of Rights; capital; citizen; city; Congress; country; Father of Our Country; government; President; right; Senators; state/states; White House; America; United States; U.S.; Presidents' Day; Memorial Day; Flag Day; Independence Day; Labor Day; Columbus Day; Thanksgiving; How; What; When; Where; Who; Why; can; come; do/does; elects; have/has; is/are/was/be; lives/lived; meet; name; pay; vote; want; a; for; here; in; of; on; the; to; we; colors; dollar bill; first; largest; many; most; north; one; people; second; south`
const WRITING = `Adams; Lincoln; Washington; American Indians; capital; citizens; Civil War; Congress; Father of Our Country; flag; free; freedom of speech; President; right; Senators; state/states; White House; Alaska; California; Canada; Delaware; Mexico; New York City; United States; Washington; Washington, D.C.; February; May; June; July; September; October; November; Presidents' Day; Memorial Day; Flag Day; Independence Day; Labor Day; Columbus Day; Thanksgiving; can; come; elect; have/has; is/was/be; lives/lived; meets; pay; vote; want; and; during; for; here; in; of; on; the; to; we; blue; dollar bill; fifty/50; first; largest; most; north; one; one hundred/100; people; red; second; south; taxes; white`

function words(list) {
  const set = new Set()
  for (const item of list.split(';')) {
    for (const part of item.split('/')) {
      for (const w of part.trim().split(/\s+/)) set.add(w.replace(/,$/, '').toLowerCase())
    }
  }
  return set
}

const src = readFileSync(new URL('../lib/english-test.ts', import.meta.url), 'utf8')
const block = (name) => {
  const start = src.indexOf('= [', src.indexOf(`const ${name}`))
  return src.slice(start, src.indexOf('\n]', start))
}
let bad = 0
for (const [name, list] of [['READING_SENTENCES', READING], ['WRITING_SENTENCES', WRITING]]) {
  const allowed = words(list)
  const texts = [...block(name).matchAll(/text: '((?:[^'\\]|\\.)*)'/g)].map((m) => m[1].replace(/\\'/g, "'"))
  for (const text of texts) {
    // D.C. and U.S. keep their periods; other punctuation is dropped.
    const tokens = text.replace(/[?,]/g, ' ').replace(/\.(\s|$)/g, (m, s, i, str) => {
      const before = str.slice(0, i)
      return /(D\.C|U\.S)$/.test(before) ? '.' + s : s
    }).split(/\s+/).filter(Boolean)
    const missing = tokens.filter((t) => !allowed.has(t.toLowerCase()))
    if (missing.length) {
      bad++
      console.log(`${name}: "${text}" uses ${missing.join(', ')}`)
    }
  }
  console.log(`${name}: ${texts.length} sentences checked`)
}
process.exit(bad ? 1 : 0)
