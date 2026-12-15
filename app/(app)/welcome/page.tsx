import Link from 'next/link'
import { redirect } from 'next/navigation'
import { auth, currentUser } from '@clerk/nextjs/server'
import { getTranslations } from 'next-intl/server'
import { isPaid } from '@/lib/server-access'
import { ConnectSignInButton } from './connect-sign-in-button'
import { InstallBanner } from '@/components/install-prompt'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'You’re unlocked · Civics Study', robots: { index: false } }

// First stop after a pay-first purchase: confirms the unlock and the email the
// account was created with, then sends the buyer on.
export default async function WelcomePage() {
  const { userId } = await auth()
  if (!userId) redirect('/sign-in?redirect_url=/welcome')
  if (!(await isPaid(userId))) redirect('/billing')

  const [user, t] = await Promise.all([currentUser(), getTranslations('billing')])
  const email = user?.primaryEmailAddress?.emailAddress ?? user?.emailAddresses?.[0]?.emailAddress ?? ''

  return (
    <div className="mx-auto max-w-md px-5 py-12">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-confident/15">
        <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-confident">
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      </div>
      <h1 className="mt-5 font-display text-4xl font-semibold tracking-tight">{t('welcomeTitle')}</h1>
      <p className="mt-3 text-lg text-muted">{t('welcomeDesc')}</p>

      <div className="mt-8 rounded-2xl border border-border bg-card p-5">
        <p className="text-sm text-muted">{t('welcomeAccount')}</p>
        <p className="mt-1 break-all font-semibold">{email}</p>
        <p className="mt-3 text-sm text-muted">{t('welcomeSignInHint')}</p>
        <ConnectSignInButton label={t('welcomeConnect')} />
      </div>

      <div className="mt-4">
        <InstallBanner placement="welcome" />
      </div>

      <Link
        href="/onboarding"
        className="mt-8 block rounded-2xl bg-primary px-6 py-4 text-center font-display text-lg font-semibold text-primary-foreground transition hover:opacity-90"
      >
        {t('welcomeContinue')}
      </Link>
    </div>
  )
}
