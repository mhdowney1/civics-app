'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { usePriceTestPrice } from '@/components/price-text'

// Shown to signed-out visitors once they've seen the value of studying:
// a free account (saves progress, unlocks the free mock interview, and lets
// us follow up by email) first, with buying as the smaller second option.
export function GuestSignupPrompt({ onDismiss }: { onDismiss?: () => void }) {
  const t = useTranslations('study')
  const { price, ready } = usePriceTestPrice()
  const pathname = usePathname()
  const search = useSearchParams().toString()
  // Come back to the same study session after signing up.
  const returnTo = `${pathname}${search ? `?${search}` : ''}`

  return (
    <div className="flex items-start justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3 text-sm">
      <div className="space-y-1">
        <p>
          {t.rich('guestPrompt', {
            link: (chunks) => (
              <Link
                href={`/sign-up?redirect_url=${encodeURIComponent(returnTo)}`}
                className="font-semibold underline underline-offset-2"
              >
                {chunks}
              </Link>
            ),
          })}
        </p>
        <p className={`text-muted ${ready ? '' : 'invisible'}`}>
          {t.rich('guestUnlock', {
            price,
            link: (chunks) => (
              <Link href="/billing" className="underline underline-offset-2 hover:text-foreground">
                {chunks}
              </Link>
            ),
          })}
        </p>
      </div>
      {onDismiss && (
        <button
          onClick={onDismiss}
          className="shrink-0 px-1 text-base leading-none text-muted hover:text-foreground"
          aria-label={t('dismiss')}
        >
          ×
        </button>
      )}
    </div>
  )
}
