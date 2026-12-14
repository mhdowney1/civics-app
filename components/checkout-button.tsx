'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { track } from '@/lib/analytics'
import { usePriceTestPrice } from '@/components/price-text'
import { useCheckoutEventProps } from '@/components/use-checkout-event-props'

export type CheckoutPlacement = 'hero' | 'pricing' | 'sticky' | 'billing' | 'paywall'

// Card checkout: redirects to Stripe's hosted Checkout page (which also offers
// Apple Pay / Google Pay when the device supports them).
export function CheckoutButton({
  price,
  placement,
  variant = 'primary',
  label,
  className = '',
}: {
  // Defaults to the visitor's price-test price.
  price?: string
  placement: CheckoutPlacement
  variant?: 'primary' | 'secondary' | 'inverse'
  label?: string
  className?: string
}) {
  const t = useTranslations('billing')
  const router = useRouter()
  const checkoutEventProps = useCheckoutEventProps()
  const testPrice = usePriceTestPrice()
  const shownPrice = price ?? testPrice.price
  const [loading, setLoading] = useState(false)

  async function handleClick() {
    setLoading(true)
    track('checkout_initiated', { checkout_ui: 'hosted', placement, ...checkoutEventProps() })
    const refCode = localStorage.getItem('ref_code')
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ui: 'hosted', referralCode: refCode ?? undefined, placement }),
      })
      if (res.status === 401) {
        // Pay-first checkout is switched off: sign up first, then come back.
        router.push('/sign-up?redirect_url=/billing')
        return
      }
      const data = await res.json()
      if (data.alreadyPaid) {
        router.replace('/dashboard')
      } else if (data.url) {
        window.location.href = data.url
      } else {
        setLoading(false)
      }
    } catch {
      setLoading(false)
    }
  }

  const styles =
    variant === 'primary'
      ? 'bg-primary text-primary-foreground hover:opacity-90'
      : variant === 'inverse'
        ? 'bg-card text-foreground hover:opacity-90'
        : 'border-2 border-foreground/80 hover:border-foreground'

  return (
    <button
      onClick={handleClick}
      disabled={loading}
      className={`w-full rounded-2xl px-6 py-4 font-sans text-base font-semibold transition active:scale-[0.99] disabled:opacity-60 ${styles} ${className}`}
    >
      {loading
        ? t('redirecting')
        : label ?? (variant === 'secondary' ? (
            t('payWithCard')
          ) : (
            <span className={price || testPrice.ready ? '' : 'invisible'}>
              {t('unlockButton', { price: shownPrice })}
            </span>
          ))}
    </button>
  )
}
