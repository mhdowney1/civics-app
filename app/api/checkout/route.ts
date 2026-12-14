import { auth, currentUser } from '@clerk/nextjs/server'
import type Stripe from 'stripe'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { googleCheckoutMetadata } from '@/lib/google-conversions'
import { metaCheckoutMetadata } from '@/lib/meta-conversions'
import { getPostHogClient } from '@/lib/posthog-server'
import { getStripe, getBaseUrl } from '@/lib/stripe'
import { resolvePriceForUser } from '@/lib/server-pricing'
import { isPaid } from '@/lib/server-access'
import { getAnonymousDistinctId } from '@/lib/posthog-distinct-id'

type CheckoutUi = 'elements' | 'hosted'

// Kill switch for pay-first checkout: on unless the PostHog flag
// `guest_checkout` exists and is turned off. When off, signed-out buyers get a
// 401 and the client sends them to sign up first, as before.
async function isGuestCheckoutEnabled(distinctId: string): Promise<boolean> {
  try {
    const enabled = await getPostHogClient().isFeatureEnabled('guest_checkout', distinctId)
    return enabled !== false
  } catch {
    return true
  }
}

export async function POST(req: Request) {
  const { userId } = await auth()
  const anonymousId = userId ? null : await getAnonymousDistinctId()
  // PostHog identity for the price test and events. Signed-out buyers are
  // identified as their Clerk user after checkout, which merges the two.
  const distinctId = userId ?? anonymousId ?? 'anonymous'

  if (!userId && !(await isGuestCheckoutEnabled(distinctId))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  if (!process.env.STRIPE_SECRET_KEY) {
    return NextResponse.json({ error: 'Stripe not configured' }, { status: 500 })
  }

  // A stale tab shouldn't be able to charge someone twice.
  if (userId && (await isPaid(userId))) {
    return NextResponse.json({ alreadyPaid: true }, { status: 409 })
  }

  const body = (await req.json().catch(() => ({}))) as {
    referralCode?: unknown
    ui?: unknown
    placement?: unknown
  }
  const referralCode = typeof body.referralCode === 'string' ? body.referralCode : undefined
  const ui: CheckoutUi = body.ui === 'elements' ? 'elements' : 'hosted'
  // Where "Back" on Stripe's hosted checkout returns to: the page the buyer
  // came from, not /billing (which is inside the app shell).
  const placement = typeof body.placement === 'string' ? body.placement : ''
  const cancelPath =
    placement === 'billing' ? '/billing' : placement === 'paywall' ? '/dashboard' : '/'

  let price
  try {
    price = await resolvePriceForUser(userId ?? anonymousId)
  } catch {
    return NextResponse.json({ error: 'Stripe price not configured' }, { status: 500 })
  }

  const user = userId ? await currentUser() : null
  const email = user?.emailAddresses?.[0]?.emailAddress
  const base = getBaseUrl()
  const cookieStore = await cookies()
  const getCookie = (name: string) => cookieStore.get(name)?.value

  const referralCouponId = process.env.STRIPE_REFERRAL_COUPON_ID
  const discountOptions: Pick<
    Stripe.Checkout.SessionCreateParams,
    'discounts' | 'allow_promotion_codes'
  > =
    referralCouponId && referralCode
      ? { discounts: [{ coupon: referralCouponId }] }
      : { allow_promotion_codes: true }

  const common: Stripe.Checkout.SessionCreateParams = {
    mode: 'payment',
    line_items: [{ price: price.priceId, quantity: 1 }],
    metadata: {
      // No userId means pay-first checkout: fulfilment finds or creates the
      // account from the email Stripe collects.
      ...(userId ? { userId } : { guest: '1', ...(anonymousId && { phDistinctId: anonymousId }) }),
      priceVariant: price.variant,
      checkoutUi: ui,
      ...(referralCode && { referralCode }),
      ...metaCheckoutMetadata(req.headers, getCookie),
      ...googleCheckoutMetadata(req.headers, getCookie),
    },
    ...discountOptions,
    automatic_tax: { enabled: true },
    ...(email && { customer_email: email }),
    // Guests: always create a Stripe customer so the email and billing ZIP
    // are kept with the payment.
    ...(!userId && { customer_creation: 'always' as const }),
  }

  const session = await getStripe().checkout.sessions.create(
    ui === 'elements'
      ? {
          ...common,
          ui_mode: 'elements',
          return_url: `${base}/billing/complete?session_id={CHECKOUT_SESSION_ID}`,
        }
      : {
          ...common,
          success_url: `${base}/billing/complete?session_id={CHECKOUT_SESSION_ID}`,
          cancel_url: `${base}${cancelPath}`,
          locale: 'auto',
        },
  )

  getPostHogClient().capture({
    distinctId,
    event: 'checkout_session_created',
    properties: {
      price_id: price.priceId,
      price_variant: price.variant,
      amount_cents: price.cents,
      checkout_ui: ui,
      guest: !userId,
    },
  })

  return ui === 'elements'
    ? NextResponse.json({ clientSecret: session.client_secret })
    : NextResponse.json({ url: session.url })
}
