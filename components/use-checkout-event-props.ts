'use client'

import { useAuth } from '@clerk/nextjs'
import posthog from 'posthog-js'
import { PRICE_TEST_FLAG, toPriceVariant } from '@/lib/pricing'

// Properties every `checkout_initiated` event carries, so the purchase funnel
// can be broken down by them. Returns a function so the price variant is read
// at click time, after PostHog's flags have loaded.
export function useCheckoutEventProps() {
  const { isSignedIn } = useAuth()
  return () => ({
    guest: !isSignedIn,
    price_variant: toPriceVariant(posthog.getFeatureFlag(PRICE_TEST_FLAG)),
  })
}
