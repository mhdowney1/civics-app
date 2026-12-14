import 'server-only'
import * as Sentry from '@sentry/nextjs'
import type Stripe from 'stripe'

const TIMEOUT_MS = 5000

// Revenue for ad reporting: what was paid, without sales tax. Null when
// nothing was paid (a 100% off code).
export function purchaseValue(
  session: Stripe.Checkout.Session,
): { value: number; currency: string } | null {
  const cents = (session.amount_total ?? 0) - (session.total_details?.amount_tax ?? 0)
  if (cents <= 0 || !session.currency) return null
  return { value: cents / 100, currency: session.currency.toUpperCase() }
}

// Posts one conversion, retrying once on a network error or 5xx. Never throws:
// a failed ad report must not affect the purchase. Both platforms ignore or
// merge repeats with the same purchase id, so a retry can't count twice.
export async function postConversion(
  platform: string,
  url: string,
  body: unknown,
  headers: Record<string, string> = {},
): Promise<void> {
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      })
      if (res.ok) return
      if (res.status >= 500 && attempt === 1) continue
      const detail = (await res.json().catch(() => null)) as { error?: { message?: string } } | null
      return reportConversionError(platform, `${res.status} ${detail?.error?.message ?? ''}`)
    } catch (err) {
      if (attempt === 2) return reportConversionError(platform, String(err))
    }
  }
}

export function reportConversionError(platform: string, detail: string) {
  const message = `[ad conversions] ${platform} purchase not recorded: ${detail}`
  console.error(message)
  Sentry.captureMessage(message, 'error')
}
