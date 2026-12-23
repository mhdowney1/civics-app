// Rebuilds the officials data used for the location questions
// (Q23 senators, Q29 representative, Q61 governor).
//
//   npm run officials:update
//
// Sources (all public, no API keys):
// - Members of Congress: unitedstates/congress-legislators (public domain,
//   updated within days of any change).
// - ZIP code -> congressional district: US Census Bureau relationship file
//   between 2020 ZIP Code Tabulation Areas and the 119th Congress districts.
//   When states redraw districts (new maps take effect for the 120th Congress
//   on 2027-01-03), switch CENSUS_ZCTA_CD_URL to the next Census file once it
//   is published.
// - Governors: openstates/people (actively maintained), including term dates,
//   so the app can pick whoever is in office on the day.
//
// Writes data/officials/officials.json and data/officials/zip-districts.json.
// A weekly GitHub Action runs this and opens a PR when anything changed.

import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync, existsSync, mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import yaml from 'js-yaml'

const LEGISLATORS_URL = 'https://unitedstates.github.io/congress-legislators/legislators-current.json'
const CENSUS_ZCTA_CD_URL =
  'https://www2.census.gov/geo/docs/maps-data/data/rel2020/cd-sld/tab20_cd11920_zcta520_natl.txt'
const OPENSTATES_REPO = 'https://github.com/openstates/people.git'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const outDir = join(root, 'data', 'officials')

// State FIPS code -> postal abbreviation (states, DC and territories).
const FIPS = {
  '01': 'AL', '02': 'AK', '04': 'AZ', '05': 'AR', '06': 'CA', '08': 'CO', '09': 'CT', '10': 'DE',
  '11': 'DC', '12': 'FL', '13': 'GA', '15': 'HI', '16': 'ID', '17': 'IL', '18': 'IN', '19': 'IA',
  '20': 'KS', '21': 'KY', '22': 'LA', '23': 'ME', '24': 'MD', '25': 'MA', '26': 'MI', '27': 'MN',
  '28': 'MS', '29': 'MO', '30': 'MT', '31': 'NE', '32': 'NV', '33': 'NH', '34': 'NJ', '35': 'NM',
  '36': 'NY', '37': 'NC', '38': 'ND', '39': 'OH', '40': 'OK', '41': 'OR', '42': 'PA', '44': 'RI',
  '45': 'SC', '46': 'SD', '47': 'TN', '48': 'TX', '49': 'UT', '50': 'VT', '51': 'VA', '53': 'WA',
  '54': 'WV', '55': 'WI', '56': 'WY', '60': 'AS', '66': 'GU', '69': 'MP', '72': 'PR', '78': 'VI',
}

async function fetchText(url) {
  const res = await fetch(url, { headers: { 'user-agent': 'civicsstudy-data-refresh' } })
  if (!res.ok) throw new Error(`${url} -> HTTP ${res.status}`)
  return res.text()
}

function districtKey(state, district) {
  // At-large seats and delegates are district 0.
  return `${state}-${Number(district) || 0}`
}

async function buildCongress() {
  const members = JSON.parse(await fetchText(LEGISLATORS_URL))
  const senators = {}
  const representatives = {}
  for (const m of members) {
    const term = m.terms[m.terms.length - 1]
    const name =
      m.name.official_full ?? [m.name.first, m.name.last].filter(Boolean).join(' ')
    if (term.type === 'sen') {
      ;(senators[term.state] ??= []).push(name)
    } else if (term.type === 'rep') {
      representatives[districtKey(term.state, term.district)] = name
    }
  }
  for (const list of Object.values(senators)) list.sort()
  const senatorCount = Object.values(senators).flat().length
  if (senatorCount < 95 || Object.keys(representatives).length < 420) {
    throw new Error(`Congress data looks incomplete: ${senatorCount} senators, ${Object.keys(representatives).length} seats`)
  }
  return { senators, representatives }
}

async function buildZipDistricts() {
  const text = await fetchText(CENSUS_ZCTA_CD_URL)
  const lines = text.replace(/^﻿/, '').split(/\r?\n/)
  const header = lines[0].split('|')
  const cdCol = header.findIndex((h) => h.startsWith('GEOID_CD'))
  const zctaCol = header.indexOf('GEOID_ZCTA5_20')
  const landCol = header.indexOf('AREALAND_PART')
  if (cdCol < 0 || zctaCol < 0) throw new Error('Unexpected Census file columns')

  // zip -> { key -> land area }, so districts are listed largest share first.
  const byZip = new Map()
  for (const line of lines.slice(1)) {
    if (!line) continue
    const cols = line.split('|')
    const zip = cols[zctaCol]
    const geoid = cols[cdCol]
    if (!zip || !geoid) continue
    const state = FIPS[geoid.slice(0, 2)]
    const cd = geoid.slice(2)
    if (!state || cd === 'ZZ') continue
    const key = districtKey(state, cd === '98' ? 0 : cd)
    const area = Number(cols[landCol]) || 0
    const entry = byZip.get(zip) ?? new Map()
    entry.set(key, (entry.get(key) ?? 0) + area)
    byZip.set(zip, entry)
  }
  const out = {}
  for (const zip of [...byZip.keys()].sort()) {
    out[zip] = [...byZip.get(zip).entries()].sort((a, b) => b[1] - a[1]).map(([key]) => key)
  }
  if (Object.keys(out).length < 30000) throw new Error('ZIP to district data looks incomplete')
  return out
}

// js-yaml turns an unquoted 2023-01-09 into a Date, and String(date) gives
// "Mon Jan 09 2023 ..." in the machine's time zone. The app compares these as
// YYYY-MM-DD strings, so always write that form.
function isoDate(value) {
  if (value == null || value === '') return null
  if (value instanceof Date) return value.toISOString().slice(0, 10)
  return String(value).slice(0, 10)
}

function buildGovernors() {
  const dir = mkdtempSync(join(tmpdir(), 'openstates-'))
  try {
    execFileSync('git', ['clone', '--quiet', '--depth', '1', '--filter=blob:none', '--sparse', OPENSTATES_REPO, dir])
    execFileSync('git', ['-C', dir, 'sparse-checkout', 'set', '--no-cone', '/data/*/executive/'])
    const governors = {}
    for (const jurisdiction of readdirSync(join(dir, 'data'))) {
      const execDir = join(dir, 'data', jurisdiction, 'executive')
      if (!existsSync(execDir)) continue
      for (const file of readdirSync(execDir)) {
        if (!file.endsWith('.yml')) continue
        const person = yaml.load(readFileSync(join(execDir, file), 'utf8'))
        for (const role of person.roles ?? []) {
          if (role.type !== 'governor') continue
          const state = jurisdiction.toUpperCase()
          ;(governors[state] ??= []).push({
            name: person.name,
            start: isoDate(role.start_date),
            end: isoDate(role.end_date),
          })
        }
      }
    }
    for (const list of Object.values(governors)) {
      list.sort((a, b) => String(a.start ?? '').localeCompare(String(b.start ?? '')))
    }
    if (Object.keys(governors).length < 50) throw new Error('Governor data looks incomplete')
    return governors
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

const [congress, zipDistricts] = await Promise.all([buildCongress(), buildZipDistricts()])
const governors = buildGovernors()

mkdirSync(outDir, { recursive: true })
writeFileSync(
  join(outDir, 'officials.json'),
  JSON.stringify(
    {
      sources: {
        congress: LEGISLATORS_URL,
        zipDistricts: CENSUS_ZCTA_CD_URL,
        governors: 'https://github.com/openstates/people',
      },
      senators: congress.senators,
      representatives: congress.representatives,
      governors,
    },
    null,
    1,
  ) + '\n',
)
writeFileSync(join(outDir, 'zip-districts.json'), JSON.stringify(zipDistricts) + '\n')

console.log(
  `officials: ${Object.values(congress.senators).flat().length} senators, ` +
    `${Object.keys(congress.representatives).length} House seats, ` +
    `${Object.keys(governors).length} governors, ${Object.keys(zipDistricts).length} ZIP codes`,
)
