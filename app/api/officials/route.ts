import { type NextRequest, NextResponse } from 'next/server'

const STATE_CAPITALS: Record<string, string> = {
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
  WI: 'Madison', WY: 'Cheyenne', DC: 'Washington D.C.',
}

// Update this map when governors change after elections.
const GOVERNORS: Record<string, string> = {
  AL: 'Kay Ivey',
  AK: 'Mike Dunleavy',
  AZ: 'Katie Hobbs',
  AR: 'Sarah Huckabee Sanders',
  CA: 'Gavin Newsom',
  CO: 'Jared Polis',
  CT: 'Ned Lamont',
  DE: 'Matt Meyer',
  FL: 'Ron DeSantis',
  GA: 'Brian Kemp',
  HI: 'Josh Green',
  ID: 'Brad Little',
  IL: 'JB Pritzker',
  IN: 'Mike Braun',
  IA: 'Kim Reynolds',
  KS: 'Laura Kelly',
  KY: 'Andy Beshear',
  LA: 'Jeff Landry',
  ME: 'Janet Mills',
  MD: 'Wes Moore',
  MA: 'Maura Healey',
  MI: 'Gretchen Whitmer',
  MN: 'Tim Walz',
  MS: 'Tate Reeves',
  MO: 'Mike Kehoe',
  MT: 'Greg Gianforte',
  NE: 'Jim Pillen',
  NV: 'Joe Lombardo',
  NH: 'Kelly Ayotte',
  NM: 'Michelle Lujan Grisham',
  NY: 'Kathy Hochul',
  NC: 'Josh Stein',
  ND: 'Kelly Armstrong',
  OH: 'Mike DeWine',
  OK: 'Kevin Stitt',
  OR: 'Tina Kotek',
  PA: 'Josh Shapiro',
  RI: 'Dan McKee',
  SC: 'Henry McMaster',
  SD: 'Kristi Noem',
  TN: 'Bill Lee',
  TX: 'Greg Abbott',
  UT: 'Spencer Cox',
  VT: 'Phil Scott',
  WA: 'Bob Ferguson',
  WV: 'Patrick Morrisey',
  WI: 'Tony Evers',
  WY: 'Mark Gordon',
}

interface WimrMember {
  name: string
  party: string
  state: string
  district: string
  phone: string
  office: string
  link: string
}

interface WimrResponse {
  results: WimrMember[]
}

export async function GET(req: NextRequest) {
  const zip = req.nextUrl.searchParams.get('zip')
  if (!zip || !/^\d{5}$/.test(zip)) {
    return NextResponse.json({ error: 'invalid zip' }, { status: 400 })
  }

  const res = await fetch(
    `https://whoismyrepresentative.com/getall_mems.php?zip=${zip}&output=json`,
  )

  if (!res.ok) {
    const body = await res.text()
    console.error('[officials] whoismyrepresentative error', res.status, body)
    return NextResponse.json({ error: 'lookup failed' }, { status: 502 })
  }

  let members: WimrMember[]
  try {
    members = ((await res.json()) as WimrResponse).results ?? []
  } catch {
    return NextResponse.json({ error: 'lookup failed' }, { status: 502 })
  }
  if (members.length === 0) {
    return NextResponse.json({ error: 'not_found' }, { status: 404 })
  }

  const senators = [...new Set(members.filter((m) => m.district === '').map((m) => m.name))]
  // A ZIP can cross congressional districts; return them all so the user can
  // pick theirs. `representative` stays the first one for older callers.
  const seen = new Set<string>()
  const representatives = members
    .filter((m) => m.district !== '')
    .filter((m) => (seen.has(m.name) ? false : (seen.add(m.name), true)))
    .map((m) => ({ name: m.name, district: m.district, state: m.state }))
  const representative = representatives[0]?.name ?? ''
  const state = representatives[0]?.state ?? members[0]?.state ?? ''
  // DC and the territories have no governor and no U.S. senators; the
  // empty strings are shown as such in the UI.
  const governor = GOVERNORS[state] ?? ''
  const stateCapital = STATE_CAPITALS[state] ?? ''

  return NextResponse.json({
    senators,
    representative,
    representatives,
    multipleDistricts: representatives.length > 1,
    governor,
    stateCapital,
    state,
  })
}
