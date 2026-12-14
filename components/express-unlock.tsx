'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { loadStripe } from '@stripe/stripe-js'
import {
  CheckoutElementsProvider,
  ExpressCheckoutElement,
  useCheckoutElements,
} from '@stripe/react-stripe-js/checkout'
import { track } from '@/lib/analytics'
import { useCheckoutEventProps } from '@/components/use-checkout-event-props'

const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
// Created once at module scope, per Stripe's guidance.
const stripePromise = publishableKey ? loadStripe(publishableKey) : null

type Props = {
  // Where the button is shown, for analytics.
  placement?: string
  // Called with true once wallet buttons are on screen, false if none can show.
  onAvailabilityChange?: (available: boolean) => void
}

// Every mount needs a Checkout Session, and the landing page gets ad traffic,
// so reuse one session per tab: shared in memory across buy boxes on a page,
// and kept in sessionStorage for 30 minutes across reloads.
const SECRET_CACHE_KEY = 'civics:checkout-secret'
const SECRET_CACHE_MS = 30 * 60 * 1000
let pendingSecret: Promise<string> | null = null

function readCachedSecret(): string | null {
  try {
    const cached = JSON.parse(sessionStorage.getItem(SECRET_CACHE_KEY) ?? 'null') as
      | { secret?: unknown; at?: unknown }
      | null
    if (
      cached &&
      typeof cached.secret === 'string' &&
      typeof cached.at === 'number' &&
      Date.now() - cached.at < SECRET_CACHE_MS
    ) {
      return cached.secret
    }
  } catch {}
  return null
}

export function clearCachedCheckoutSecret() {
  pendingSecret = null
  try {
    sessionStorage.removeItem(SECRET_CACHE_KEY)
  } catch {}
}

function getClientSecret(onAlreadyPaid: () => void, placement?: string): Promise<string> {
  if (pendingSecret) return pendingSecret
  const cached = readCachedSecret()
  if (cached) {
    pendingSecret = Promise.resolve(cached)
    return pendingSecret
  }
  const refCode = localStorage.getItem('ref_code')
  pendingSecret = fetch('/api/checkout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ui: 'elements', referralCode: refCode ?? undefined, placement }),
  })
    .then(async (res) => {
      const data = await res.json()
      if (data.alreadyPaid) {
        onAlreadyPaid()
        throw new Error('already_paid')
      }
      if (!data.clientSecret) throw new Error(data.error ?? 'checkout_failed')
      const secret = data.clientSecret as string
      try {
        sessionStorage.setItem(SECRET_CACHE_KEY, JSON.stringify({ secret, at: Date.now() }))
      } catch {}
      return secret
    })
    .catch((err) => {
      pendingSecret = null
      throw err
    })
  return pendingSecret
}

// One-tap Apple Pay / Google Pay / Link unlock. Renders nothing when no wallet
// is available on this device, so callers should keep a card fallback.
// Client-only (load with next/dynamic, ssr: false): it creates one Checkout
// Session per mount, which needs the browser (localStorage, cookies).
export default function ExpressUnlock({ placement, onAvailabilityChange }: Props) {
  const router = useRouter()
  const [clientSecret] = useState(() =>
    getClientSecret(() => router.replace('/dashboard'), placement),
  )

  if (!stripePromise) return null

  return (
    <CheckoutElementsProvider
      stripe={stripePromise}
      options={{
        clientSecret,
        elementsOptions: { appearance: { theme: 'stripe' } },
      }}
    >
      <ExpressButtons placement={placement} onAvailabilityChange={onAvailabilityChange} />
    </CheckoutElementsProvider>
  )
}

function ExpressButtons({ placement, onAvailabilityChange }: Props) {
  const t = useTranslations('billing')
  const state = useCheckoutElements()
  const checkoutEventProps = useCheckoutEventProps()
  const [visible, setVisible] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const errorMessage = state.type === 'error' ? state.error.message : null
  useEffect(() => {
    if (errorMessage === null) return
    // A cached session may have expired or already been paid. Start fresh
    // next time; the card button stays available meanwhile.
    clearCachedCheckoutSecret()
    onAvailabilityChange?.(false)
    track('express_checkout_unavailable', { placement, reason: 'checkout_error', message: errorMessage })
  }, [errorMessage, onAvailabilityChange, placement])

  if (state.type === 'error') return null

  return (
    <div>
      <div style={{ visibility: visible ? 'visible' : 'hidden' }}>
        <ExpressCheckoutElement
          options={{
            buttonType: { applePay: 'buy', googlePay: 'buy' },
            buttonHeight: 55,
            buttonTheme: undefined,
            // One button: the device's own wallet first. Without an explicit
            // order Stripe could fill the slot with Link, Amazon Pay or Klarna
            // instead of Apple Pay / Google Pay. Those stay available on the
            // hosted card checkout. overflow must be 'auto' with a row limit
            // (Stripe rejects 'never' unless maxRows is 0, and the button then
            // fails to render at all); 'auto' adds a "more options" link when
            // the device has more than one wallet.
            layout: { maxRows: 1, maxColumns: 1, overflow: 'auto' },
            paymentMethodOrder: ['apple_pay', 'google_pay', 'link'],
            paymentMethods: {
              applePay: 'always',
              googlePay: 'always',
              link: 'auto',
              amazonPay: 'never',
              klarna: 'never',
              paypal: 'never',
            },
          }}
          onReady={({ availablePaymentMethods }) => {
            const wallets = availablePaymentMethods
              ? Object.entries(availablePaymentMethods)
                  .filter(([, on]) => on)
                  .map(([name]) => name)
              : []
            const available = wallets.length > 0
            setVisible(available)
            onAvailabilityChange?.(available)
            track(available ? 'express_checkout_shown' : 'express_checkout_unavailable', {
              wallets,
              placement,
              reason: available ? undefined : 'no_wallets',
              available_payment_methods: availablePaymentMethods ?? null,
            })
          }}
          onLoadError={(event) => {
            setVisible(false)
            onAvailabilityChange?.(false)
            track('express_checkout_unavailable', {
              placement,
              reason: 'load_error',
              message: event.error?.message,
              code: event.error?.code,
            })
          }}
          onCancel={() => track('express_checkout_cancelled')}
          onConfirm={async (event) => {
            if (state.type !== 'success') return
            setError(null)
            // Stripe gives no click event here, so wallet buyers enter the
            // purchase funnel when they approve the payment.
            track('checkout_initiated', {
              checkout_ui: 'elements',
              placement,
              ...checkoutEventProps(),
            })
            track('express_checkout_confirmed', { wallet: event.expressPaymentType, placement })
            const result = await state.checkout.confirm({
              expressCheckoutConfirmEvent: event,
            })
            // On success Stripe redirects to the session's return_url.
            if (result.type === 'error') {
              track('express_checkout_confirm_failed', {
                error_code: result.error.code,
              })
              setError(t('paymentFailed'))
            }
          }}
        />
      </div>
      {error && <p className="mt-3 text-center text-sm text-brand-red">{error}</p>}
    </div>
  )
}
