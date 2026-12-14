import 'server-only'
import { createHash, createSign } from 'node:crypto'
import type Stripe from 'stripe'
import {
  GOOGLE_CLICK_COOKIE,
  hasPrivacySignal,
  parseGoogleClick,
} from '@/lib/ad-attribution'
import { postConversion, purchaseValue, reportConversionError } from '@/lib/ad-conversions'

// Google's Data Manager API. It replaced the Google Ads API for new offline
// conversion uploads in June 2026.
const INGEST_URL = 'https://datamanager.googleapis.com/v1/events:ingest'
const TOKEN_URL = 'https://oauth2.googleapis.com/token'
const SCOPE = 'https://www.googleapis.com/auth/datamanager'

export function isGoogleAdsConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_ADS_CUSTOMER_ID &&
      process.env.GOOGLE_ADS_CONVERSION_ACTION_ID &&
      process.env.GOOGLE_ADS_SERVICE_ACCOUNT_EMAIL &&
      process.env.GOOGLE_ADS_SERVICE_ACCOUNT_KEY,
  )
}

// What to keep on the Checkout Session so the purchase can be reported later.
// Empty unless the buyer came from a Google ad.
export function googleCheckoutMetadata(
  headers: Headers,
  getCookie: (name: string) => string | undefined,
): Record<string, string> {
  if (!isGoogleAdsConfigured() || hasPrivacySignal(headers)) return {}
  const cookie = getCookie(GOOGLE_CLICK_COOKIE)
  return cookie && parseGoogleClick(cookie) ? { googleClick: cookie } : {}
}

export async function sendGooglePurchase(
  session: Stripe.Checkout.Session,
  paidAt: Date,
): Promise<void> {
  const click = parseGoogleClick(session.metadata?.googleClick)
  if (!isGoogleAdsConfigured() || !click) return
  const value = purchaseValue(session)
  if (!value) return

  let token: string
  try {
    token = await getAccessToken()
  } catch (err) {
    return reportConversionError('google', String(err))
  }

  const email = session.customer_details?.email
  await postConversion(
    'google',
    INGEST_URL,
    {
      destinations: [
        {
          operatingAccount: {
            accountType: 'GOOGLE_ADS',
            accountId: process.env.GOOGLE_ADS_CUSTOMER_ID!.replace(/\D/g, ''),
          },
          productDestinationId: process.env.GOOGLE_ADS_CONVERSION_ACTION_ID,
        },
      ],
      encoding: 'HEX',
      // Test-mode purchases are checked by Google but not recorded.
      validateOnly: !session.livemode,
      events: [
        {
          adIdentifiers: { [click.type]: click.id },
          eventSource: 'WEB',
          eventTimestamp: paidAt.toISOString(),
          // Google counts each transaction id once.
          transactionId: session.id,
          conversionValue: value.value,
          currency: value.currency,
          ...(email && {
            userData: { userIdentifiers: [{ emailAddress: hashEmail(email) }] },
          }),
        },
      ],
    },
    { Authorization: `Bearer ${token}` },
  )
}

// Google's rules: lowercase, and for Gmail ignore dots and "+" suffixes.
function hashEmail(email: string): string {
  const [name = '', domain = ''] = email.trim().toLowerCase().split('@')
  const isGmail = domain === 'gmail.com' || domain === 'googlemail.com'
  const local = isGmail ? name.split('+')[0].replaceAll('.', '') : name
  return createHash('sha256').update(`${local}@${domain}`).digest('hex')
}

// Service account sign-in: a short-lived signed JWT swapped for an access token.
async function getAccessToken(): Promise<string> {
  const now = Math.floor(Date.now() / 1000)
  const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url')
  const unsigned = `${encode({ alg: 'RS256', typ: 'JWT' })}.${encode({
    iss: process.env.GOOGLE_ADS_SERVICE_ACCOUNT_EMAIL,
    scope: SCOPE,
    aud: TOKEN_URL,
    iat: now,
    exp: now + 600,
  })}`
  // Env vars often store the key's line breaks as a literal \n.
  const key = process.env.GOOGLE_ADS_SERVICE_ACCOUNT_KEY!.replaceAll('\\n', '\n')
  const signature = createSign('RSA-SHA256').update(unsigned).sign(key, 'base64url')

  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: `${unsigned}.${signature}`,
    }),
    signal: AbortSignal.timeout(5000),
  })
  const data = (await res.json()) as { access_token?: string; error_description?: string }
  if (!data.access_token) throw new Error(`sign-in failed: ${data.error_description ?? res.status}`)
  return data.access_token
}
