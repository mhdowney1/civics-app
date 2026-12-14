import 'server-only'
import { createHash } from 'node:crypto'
import type Stripe from 'stripe'
import { META_CLICK_COOKIE, hasPrivacySignal, parseMetaClick } from '@/lib/ad-attribution'
import { postConversion, purchaseValue } from '@/lib/ad-conversions'
import { getBaseUrl } from '@/lib/stripe'

const GRAPH_API_VERSION = 'v27.0'

export function isMetaConfigured(): boolean {
  return Boolean(process.env.META_PIXEL_ID && process.env.META_CAPI_ACCESS_TOKEN)
}

// What to keep on the Checkout Session so the purchase can be reported later.
// Empty unless the buyer came from a Meta ad. The webhook request comes from
// Stripe, so the buyer's IP and user agent have to be saved here.
export function metaCheckoutMetadata(
  headers: Headers,
  getCookie: (name: string) => string | undefined,
): Record<string, string> {
  if (!isMetaConfigured() || hasPrivacySignal(headers)) return {}
  const fbc = parseMetaClick(getCookie(META_CLICK_COOKIE))
  if (!fbc) return {}
  const ip = headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  const userAgent = headers.get('user-agent')?.slice(0, 500)
  return {
    metaFbc: fbc,
    ...(ip && { metaIp: ip }),
    ...(userAgent && { metaUa: userAgent }),
  }
}

export async function sendMetaPurchase(
  session: Stripe.Checkout.Session,
  userId: string,
  paidAt: Date,
): Promise<void> {
  const fbc = session.metadata?.metaFbc
  if (!isMetaConfigured() || !fbc) return
  const value = purchaseValue(session)
  if (!value) return

  // Test-mode purchases only go to the Test Events tab, never to real reports.
  const testCode = session.livemode ? undefined : process.env.META_TEST_EVENT_CODE
  if (!session.livemode && !testCode) return

  const email = session.customer_details?.email?.trim().toLowerCase()
  await postConversion(
    'meta',
    `https://graph.facebook.com/${GRAPH_API_VERSION}/${process.env.META_PIXEL_ID}/events`,
    {
      access_token: process.env.META_CAPI_ACCESS_TOKEN,
      ...(testCode && { test_event_code: testCode }),
      data: [
        {
          event_name: 'Purchase',
          event_time: Math.floor(paidAt.getTime() / 1000),
          // Meta drops repeats with the same event_id.
          event_id: session.id,
          action_source: 'website',
          event_source_url: getBaseUrl(),
          user_data: {
            fbc,
            external_id: [sha256(userId)],
            ...(email && { em: [sha256(email)] }),
            ...(session.metadata?.metaIp && { client_ip_address: session.metadata.metaIp }),
            ...(session.metadata?.metaUa && { client_user_agent: session.metadata.metaUa }),
          },
          custom_data: value,
        },
      ],
    },
  )
}

function sha256(value: string): string {
  return createHash('sha256').update(value).digest('hex')
}
