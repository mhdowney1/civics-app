// Remembers which ad click brought a visitor here, so the purchase can be
// reported back to that ad platform from the server. Used by proxy.ts (sets the
// cookie on landing) and /api/checkout (copies it onto the Checkout Session).
// Visitors who did not come from an ad get no cookie, and nothing about their
// purchase is shared.

export const META_CLICK_COOKIE = 'civics-fbc'
export const GOOGLE_CLICK_COOKIE = 'civics-gclick'

export const AD_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 90

// Click ids are opaque and case-sensitive. The length limit keeps the stored
// value under Stripe's 500-character metadata limit.
const CLICK_ID = /^[A-Za-z0-9_.-]{1,450}$/

// Meta's `fbc` format: fb.<subdomain index>.<click time in ms>.<fbclid>.
// Returns null when there is nothing new to store. The same click seen again
// (a reload, for example) keeps its original time.
export function metaClickValue(
  params: URLSearchParams,
  current: string | undefined,
  now = Date.now(),
): string | null {
  const fbclid = params.get('fbclid')
  if (!fbclid || !CLICK_ID.test(fbclid)) return null
  if (current?.endsWith(`.${fbclid}`)) return null
  return `fb.1.${now}.${fbclid}`
}

export function parseMetaClick(value: string | undefined): string | null {
  return value && value.length <= 500 && /^fb\.1\.\d{13}\.[A-Za-z0-9_.-]+$/.test(value)
    ? value
    : null
}

// Google uses one of three click ids, depending on the device. Stored as
// "<type>:<id>". Returns null when the landing URL has none.
const GOOGLE_CLICK_TYPES = ['gclid', 'gbraid', 'wbraid'] as const
type GoogleClick = { type: (typeof GOOGLE_CLICK_TYPES)[number]; id: string }

export function googleClickValue(params: URLSearchParams): string | null {
  for (const type of GOOGLE_CLICK_TYPES) {
    const id = params.get(type)
    if (id && CLICK_ID.test(id)) return `${type}:${id}`
  }
  return null
}

export function parseGoogleClick(value: string | undefined): GoogleClick | null {
  const [prefix, id] = value?.split(':') ?? []
  const type = GOOGLE_CLICK_TYPES.find((known) => known === prefix)
  return type && id && CLICK_ID.test(id) ? { type, id } : null
}

// Global Privacy Control: the browser is asking not to have data shared.
export function hasPrivacySignal(headers: Headers): boolean {
  return headers.get('sec-gpc') === '1'
}
