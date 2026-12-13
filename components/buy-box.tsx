'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import { useTranslations } from 'next-intl'
import { CheckoutButton, type CheckoutPlacement } from '@/components/checkout-button'
import { usePriceTestPrice } from '@/components/price-text'

const ExpressUnlock = dynamic(() => import('@/components/express-unlock'), { ssr: false })

// The main purchase block: a one-tap wallet button (Apple Pay / Google Pay /
// Link) when the device has one, with card checkout underneath. Used on the
// landing page hero, /billing and the paywall after the free test.
export function BuyBox({
  placement,
  expressEnabled,
  price,
  showTrust = false,
  tryFree,
}: {
  placement: CheckoutPlacement
  expressEnabled: boolean
  // Server-resolved price; falls back to the visitor's price-test price.
  price?: string
  showTrust?: boolean
  tryFree?: { href: string; label: string }
}) {
  const t = useTranslations('landing')
  const tb = useTranslations('billing')
  const fallbackPrice = usePriceTestPrice()
  const shownPrice = price ?? fallbackPrice

  // Only create a Checkout Session once the buy box is close to the screen.
  const ref = useRef<HTMLDivElement>(null)
  const [nearScreen, setNearScreen] = useState(false)
  // null while we find out whether this device has a wallet.
  const [walletsAvailable, setWalletsAvailable] = useState<boolean | null>(null)

  useEffect(() => {
    if (!expressEnabled || nearScreen) return
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setNearScreen(true)
          observer.disconnect()
        }
      },
      { rootMargin: '200px' },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [expressEnabled, nearScreen])

  return (
    <div ref={ref} className="flex flex-col gap-3">
      {expressEnabled && nearScreen && (
        <ExpressUnlock placement={placement} onAvailabilityChange={setWalletsAvailable} />
      )}
      {walletsAvailable && (
        <p className="text-center text-xs uppercase tracking-[0.18em] text-muted">
          {tb('orPayWithCard')}
        </p>
      )}
      <CheckoutButton
        price={shownPrice}
        placement={placement}
        variant={walletsAvailable ? 'secondary' : 'primary'}
      />

      {showTrust && (
        <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-muted">
          {[t('trust.instant'), t('trust.languages'), t('trust.secure')].map((item) => (
            <li key={item} className="flex items-center gap-1.5">
              <Check className="text-confident" />
              {item}
            </li>
          ))}
        </ul>
      )}

      {tryFree && (
        <Link
          href={tryFree.href}
          className="self-center py-2 text-sm font-semibold underline underline-offset-4 hover:opacity-80"
        >
          {tryFree.label}
        </Link>
      )}
    </div>
  )
}

export function Check({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`shrink-0 ${className}`}
    >
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  )
}
