'use client'

import { useEffect, useState } from 'react'
import posthog from 'posthog-js'
import { useTranslations } from 'next-intl'
import {
  PRICE_TEST_FLAG,
  PRICE_VARIANTS,
  DEFAULT_PRICE_VARIANT,
  toPriceVariant,
  formatPrice,
} from '@/lib/pricing'

const FLAG_WAIT_MS = 1500

// The visitor's price-test price for display on public pages. Uses the same
// PostHog flag as checkout, so the landing page and /billing agree.
// (Enable "persist flag across authentication steps" on `price_test` in
// PostHog so the variant survives sign-up.)
//
// `ready` is false until the variant is known, so nobody in a price test sees
// the default price first. If flags don't load in time, the default is shown.
export function usePriceTestPrice(): { price: string; ready: boolean } {
  const [cents, setCents] = useState<number>(PRICE_VARIANTS[DEFAULT_PRICE_VARIANT].cents)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setReady(true), posthog.__loaded ? FLAG_WAIT_MS : 0)
    const unsubscribe = posthog.__loaded
      ? posthog.onFeatureFlags(() => {
          const variant = toPriceVariant(posthog.getFeatureFlag(PRICE_TEST_FLAG))
          setCents(PRICE_VARIANTS[variant].cents)
          setReady(true)
        })
      : undefined
    return () => {
      clearTimeout(timer)
      unsubscribe?.()
    }
  }, [])

  return { price: formatPrice(cents), ready }
}

type LandingPriceKey = 'pricing.footnote' | 'pricing.cta' | 'sticky.cta'

export function LandingPriceText({ messageKey }: { messageKey: LandingPriceKey }) {
  const t = useTranslations('landing')
  const { price, ready } = usePriceTestPrice()
  return <span className={ready ? '' : 'invisible'}>{t(messageKey, { price })}</span>
}

// Just the formatted price (for example "$14.99"). Keeps its space while loading.
export function LandingPrice() {
  const { price, ready } = usePriceTestPrice()
  return <span className={ready ? '' : 'invisible'}>{price}</span>
}
