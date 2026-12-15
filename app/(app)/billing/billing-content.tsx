'use client'

import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { BuyBox, Check } from '@/components/buy-box'
import { REFUND_DAYS } from '@/lib/contact'

export function BillingContent({
  price,
  expressEnabled,
}: {
  price: string
  expressEnabled: boolean
}) {
  const t = useTranslations('billing')
  const tf = useTranslations('landing.footer')

  const features = [
    t('feature1'),
    t('feature2'),
    t('feature3'),
    t('feature4'),
  ]

  return (
    <div className="mx-auto max-w-md px-5 py-16">
      <div className="rounded-3xl border border-border bg-card p-8">
        <p className="text-sm uppercase tracking-[0.18em] text-muted">
          {t('badge')}
        </p>
        <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight">
          {t('heading')}
        </h1>
        <p className="mt-3 text-muted">{t('desc')}</p>

        <div className="my-8 text-center">
          <span className="font-display text-6xl font-semibold tracking-tight">
            {price}
          </span>
          <p className="mt-1 text-sm text-muted">{t('priceSub')}</p>
        </div>

        <ul className="mb-8 space-y-3 text-sm">
          {features.map((feature) => (
            <li key={feature} className="flex items-center gap-3">
              <Check className="text-confident" />
              <span>{feature}</span>
            </li>
          ))}
        </ul>

        <BuyBox placement="billing" expressEnabled={expressEnabled} price={price} />
        <p className="mt-4 text-center text-xs text-muted">
          <Link href="/terms#refunds" className="underline hover:text-foreground">
            {t('refundNote', { days: REFUND_DAYS })}
          </Link>
        </p>
      </div>

      <p className="mt-6 text-center text-xs text-muted">
        {t('alreadyUnlocked')}{' '}
        <Link href="/dashboard" className="underline hover:text-foreground">
          {t('goToDashboard')}
        </Link>
        {' · '}
        <Link href="/privacy" className="underline hover:text-foreground">
          {tf('privacy')}
        </Link>
        {' · '}
        <Link href="/terms" className="underline hover:text-foreground">
          {tf('terms')}
        </Link>
      </p>
    </div>
  )
}
