import { type NextRequest, NextResponse } from 'next/server'
import officials from '@/data/officials/officials.json'
import zipDistricts from '@/data/officials/zip-districts.json'

// Answers for the location questions (Q23 senators, Q29 representative,
// Q61 governor, Q62 capital), from data bundled with the app and refreshed
// weekly by scripts/update-officials.mjs (see that file for the sources).

const CAPITALS: Record<string, string> = {
  AL: 'Montgomery', AK: 'Juneau', AZ: 'Phoenix', AR: 'Little Rock',
  CA: 'Sacramento', CO: 'Denver', CT: 'Hartford', DE: 'Dover',
  FL: 'Tallahassee', GA: 'Atlanta', HI: 'Honolulu', ID: 'Boise',
  IL: 'Springfield', IN: 'Indianapolis', IA: 'Des Moines', KS: 'Topeka',
  KY: 'Frankfort', LA: 'Baton Rouge', ME: 'Augusta', MD: 'Annapolis',
  MA: 'Boston', MI: 'Lansing', MN: 'Saint Paul', MS: 'Jackson',
  MO: 'Jefferson City', MT: 'Helena', NE: 'Lincoln', NV: 'Carson City',
  NH: 'Concord', NJ: 'Trenton', NM: 'Santa Fe', NY: 'Albany',
  NC: 'Raleigh', ND: 'Bismarck', OH: 'Columbus', OK: 'Oklahoma City',
  OR: 'Salem', PA: 'Harrisburg', RI: 'Providence', SC: 'Columbia',
  SD: 'Pierre', TN: 'Nashville', TX: 'Austin', UT: 'Salt Lake City',
  VT: 'Montpelier', VA: 'Richmond', WA: 'Olympia', WV: 'Charleston',
  WI: 'Madison', WY: 'Cheyenne',
  // USCIS: territory residents name the territory's capital. D.C. is not a
  // state and has no capital, so it is left out on purpose.
  PR: 'San Juan', GU: 'Hagåtña', VI: 'Charlotte Amalie', AS: 'Pago Pago', MP: 'Saipan',
}

// D.C. has a mayor, not a governor (the civics answer is that D.C. has no
// governor), so its entry in the source data is ignored.
const NO_GOVERNOR = new Set(['DC'])

type GovernorTerm = { name: string; start: string | null; end: string | null }

const data = officials as {
  senators: Record<string, string[]>
  representatives: Record<string, string>
  governors: Record<string, GovernorTerm[]>
}
const zips = zipDistricts as Record<string, string[]>

function todayIso(): string {
  return new Date().toISOString().slice(0, 10)
}

// Whoever holds office today. If the data hasn't caught up with a new term
// yet, fall back to the most recent governor rather than none.
function currentGovernor(state: string): string {
  if (NO_GOVERNOR.has(state)) return ''
  const terms = data.governors[state] ?? []
  const today = todayIso()
  const started = terms.filter((t) => !t.start || t.start <= today)
  const current = started.find((t) => !t.end || today < t.end)
  return (current ?? started[started.length - 1])?.name ?? ''
}

export async function GET(req: NextRequest) {
  const zip = req.nextUrl.searchParams.get('zip')
  if (!zip || !/^\d{5}$/.test(zip)) {
    return NextResponse.json({ error: 'invalid zip' }, { status: 400 })
  }

  // Districts are listed largest share of the ZIP first.
  const districts = zips[zip]
  if (!districts?.length) {
    return NextResponse.json({ error: 'not_found' }, { status: 404 })
  }

  const state = districts[0].split('-')[0]
  const representatives = districts
    .filter((key) => key.startsWith(`${state}-`))
    .map((key) => {
      const district = key.split('-')[1]
      const name = data.representatives[key] ?? ''
      return {
        name,
        district: district === '0' ? 'At large' : district,
        state,
        vacant: !name,
      }
    })

  return NextResponse.json(
    {
      senators: data.senators[state] ?? [],
      representative: representatives[0]?.name ?? '',
      representatives,
      multipleDistricts: representatives.length > 1,
      governor: currentGovernor(state),
      stateCapital: CAPITALS[state] ?? '',
      state,
    },
    { headers: { 'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800' } },
  )
}
