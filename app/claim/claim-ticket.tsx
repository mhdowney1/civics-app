'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuth, useSignIn } from '@clerk/nextjs'
import { useTranslations } from 'next-intl'

export function ClaimTicket() {
  const t = useTranslations('billing')
  const router = useRouter()
  const { isLoaded, isSignedIn } = useAuth()
  const { signIn } = useSignIn()
  const [failed, setFailed] = useState(false)
  const started = useRef(false)

  useEffect(() => {
    if (!isLoaded || started.current) return
    started.current = true

    if (isSignedIn) {
      router.replace('/welcome')
      return
    }

    const ticket = new URLSearchParams(window.location.hash.slice(1)).get('t')
    // Drop the ticket from the address bar and history straight away.
    window.history.replaceState(null, '', window.location.pathname)

    ;(async () => {
      if (!ticket) {
        setFailed(true)
        return
      }
      const { error } = await signIn.ticket({ ticket })
      if (error || signIn.status !== 'complete') {
        setFailed(true)
        return
      }
      const { error: finalizeError } = await signIn.finalize()
      if (finalizeError) {
        setFailed(true)
        return
      }
      router.replace('/welcome')
    })()
  }, [isLoaded, isSignedIn, signIn, router])

  if (failed) {
    return (
      <>
        <h1 className="font-display text-3xl font-semibold tracking-tight">{t('claimFailedTitle')}</h1>
        <p className="mt-3 text-muted">{t('claimFailedDesc')}</p>
        <Link
          href="/sign-in?redirect_url=/welcome"
          className="mt-8 inline-block rounded-2xl bg-primary px-6 py-3.5 font-display font-semibold text-primary-foreground"
        >
          {t('signInToContinue')}
        </Link>
      </>
    )
  }

  return (
    <>
      <h1 className="font-display text-3xl font-semibold tracking-tight">{t('claimingTitle')}</h1>
      <p className="mt-3 text-muted animate-pulse-soft">{t('redirecting')}</p>
    </>
  )
}
