import type { Metadata } from 'next'
import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import { Wordmark } from '@/components/wordmark'
import { isValidUnsubscribe } from '@/lib/reminders'
import { UnsubscribeButton } from './unsubscribe-button'

export const metadata: Metadata = {
  title: 'Unsubscribe · Civics Study',
  robots: { index: false },
  // Keep the token out of referrers.
  referrer: 'no-referrer',
}

export default async function UnsubscribePage({
  searchParams,
}: {
  searchParams: Promise<{ u?: string | string[]; t?: string | string[] }>
}) {
  const [{ u, t: token }, t] = await Promise.all([searchParams, getTranslations('unsubscribe')])
  const valid =
    typeof u === 'string' && typeof token === 'string' && isValidUnsubscribe(u, token)

  return (
    <main className="mx-auto max-w-md px-5 py-16 text-center">
      <Link href="/" aria-label="Civics Study home">
        <Wordmark />
      </Link>
      <h1 className="mt-10 font-display text-3xl font-semibold tracking-tight">{t('title')}</h1>
      {valid ? (
        <UnsubscribeButton query={new URLSearchParams({ u, t: token }).toString()} />
      ) : (
        <p className="mt-3 text-muted">{t('invalid')}</p>
      )}
    </main>
  )
}
