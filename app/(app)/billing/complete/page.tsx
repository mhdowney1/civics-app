import Link from 'next/link'
import { redirect } from 'next/navigation'
import { auth, clerkClient } from '@clerk/nextjs/server'
import { getTranslations } from 'next-intl/server'
import { getStripe } from '@/lib/stripe'
import { fulfillCheckoutSession } from '@/lib/fulfill-checkout'
import { takeSignInTicket } from '@/lib/checkout-user'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Payment · Civics Study' }

// A pay-first buyer is only signed in automatically from a fresh return.
const AUTO_SIGN_IN_WINDOW_SECONDS = 60 * 60

// Stripe sends the buyer here after paying (hosted success_url and the
// Express Checkout return_url). We fulfil right away instead of waiting
// for the webhook, so the user never lands on a still-locked dashboard.
export default async function BillingCompletePage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>
}) {
  const [{ userId }, { session_id: sessionId }] = await Promise.all([auth(), searchParams])
  if (!sessionId) redirect('/billing')

  let session
  try {
    session = await getStripe().checkout.sessions.retrieve(sessionId)
  } catch {
    redirect('/billing')
  }

  const ownerId = session.metadata?.userId
  if (ownerId) {
    // Signed-in checkout. Never fulfil someone else's session from a shared
    // or guessed URL.
    if (!userId) redirect(`/sign-in?redirect_url=${encodeURIComponent(`/billing/complete?session_id=${sessionId}`)}`)
    if (ownerId !== userId) redirect('/billing')
  }

  const result = await fulfillCheckoutSession(session)
  const t = await getTranslations('billing')

  if (result.status === 'not_paid') {
    // Payment not confirmed yet (e.g. an async method still processing).
    // The webhook will unlock the account when it clears.
    return (
      <Message title={t('processingTitle')} body={t('processingDesc')}>
        <Link
          href="/dashboard"
          className="mt-8 inline-block rounded-2xl border border-border px-6 py-3.5 font-display font-semibold"
        >
          {t('goToDashboard')}
        </Link>
      </Message>
    )
  }

  if (result.status === 'missing_user') redirect('/billing')

  if (ownerId) redirect('/dashboard?paid=1')

  // Pay-first checkout from here on.
  if (userId === result.userId) redirect('/welcome')

  if (
    !userId &&
    result.createdUser &&
    isRecent(session.created) &&
    (await takeSignInTicket(session.id))
  ) {
    // The account was created by this purchase, so whoever just paid owns it.
    // The ticket is single-use, short-lived and passed in the URL fragment so
    // it stays out of server logs and referrers.
    const clerk = await clerkClient()
    const token = await clerk.signInTokens.createSignInToken({
      userId: result.userId,
      expiresInSeconds: 600,
    })
    redirect(`/claim#t=${encodeURIComponent(token.token)}`)
  }

  // The email already had an account (or this link was already used). Typing
  // an email at checkout doesn't prove you own it, so ask them to sign in.
  // The purchase is already on the account.
  const email = session.customer_details?.email ?? ''
  return (
    <Message
      title={t('savedTitle')}
      body={t('savedDesc', { email: maskEmail(email) })}
    >
      <Link
        href="/sign-in?redirect_url=/welcome"
        className="mt-8 inline-block rounded-2xl bg-primary px-6 py-3.5 font-display font-semibold text-primary-foreground"
      >
        {t('signInToContinue')}
      </Link>
    </Message>
  )
}

function Message({
  title,
  body,
  children,
}: {
  title: string
  body: string
  children: React.ReactNode
}) {
  return (
    <div className="mx-auto max-w-md px-5 py-16 text-center">
      <h1 className="font-display text-3xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-3 text-muted">{body}</p>
      {children}
    </div>
  )
}

// Stripe timestamps are in seconds.
function isRecent(createdSeconds: number): boolean {
  return Date.now() / 1000 - createdSeconds < AUTO_SIGN_IN_WINDOW_SECONDS
}

function maskEmail(email: string): string {
  const [name, domain] = email.split('@')
  if (!name || !domain) return email
  return `${name.slice(0, 1)}${'•'.repeat(Math.max(1, Math.min(name.length - 1, 6)))}@${domain}`
}
