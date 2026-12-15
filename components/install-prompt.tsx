'use client'

import { useEffect, useState, useSyncExternalStore } from 'react'
import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { track } from '@/lib/analytics'

// "Add to Home Screen" help. iPhone has no install button a site can show, so
// we explain the two taps. Android Chrome offers its own install prompt, which
// we keep and trigger from a button.

type InstallState = 'installed' | 'ios' | 'android' | 'other'

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

// Chrome fires this once, early, so it is kept for whenever a button is shown.
let deferredPrompt: BeforeInstallPromptEvent | null = null
const listeners = new Set<() => void>()
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    deferredPrompt = event as BeforeInstallPromptEvent
    listeners.forEach((notify) => notify())
  })
  window.addEventListener('appinstalled', () => {
    deferredPrompt = null
    listeners.forEach((notify) => notify())
  })
}

function subscribe(notify: () => void) {
  listeners.add(notify)
  return () => listeners.delete(notify)
}

export function isStandalone(): boolean {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  )
}

function readState(): InstallState {
  if (isStandalone()) return 'installed'
  const ua = navigator.userAgent
  // iPadOS reports itself as a Mac, but with touch.
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)
  if (ios) return 'ios'
  if (deferredPrompt) return 'android'
  return 'other'
}

// Null while rendering on the server, so nothing about the device is guessed.
function useInstallState(): InstallState | null {
  return useSyncExternalStore(subscribe, readState, () => null)
}

async function promptAndroidInstall(placement: string) {
  const event = deferredPrompt
  if (!event) return
  await event.prompt()
  const { outcome } = await event.userChoice
  track('install_prompt_answered', { placement, outcome })
  deferredPrompt = null
  listeners.forEach((notify) => notify())
}

const DISMISS_KEY = 'civics:install-dismissed-at'
const DISMISS_DAYS = 30

function recentlyDismissed(): boolean {
  try {
    const at = Number(localStorage.getItem(DISMISS_KEY))
    return Boolean(at) && Date.now() - at < DISMISS_DAYS * 86_400_000
  } catch {
    return false
  }
}

// Small, dismissible card for moments people are glad they came: the end of a
// study session and the welcome page after buying. Phones only.
export function InstallBanner({ placement }: { placement: string }) {
  const t = useTranslations('install')
  const state = useInstallState()
  const [dismissed, setDismissed] = useState(false)
  const visible =
    !dismissed && (state === 'ios' || state === 'android') && !recentlyDismissed()

  useEffect(() => {
    if (visible) track('install_prompt_shown', { placement, platform: state })
  }, [visible, placement, state])

  if (!visible) return null

  function dismiss() {
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()))
    } catch {}
    track('install_prompt_dismissed', { placement, platform: state })
    setDismissed(true)
  }

  return (
    <div className="flex w-full items-start gap-3 rounded-2xl border border-border bg-card p-4 text-left">
      <Image src="/icons/icon-192.png" alt="" width={40} height={40} className="h-10 w-10 shrink-0 rounded-[10px]" />
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{t('bannerTitle')}</p>
        {state === 'ios' ? (
          <IosSteps />
        ) : (
          <button
            type="button"
            onClick={() => promptAndroidInstall(placement)}
            className="mt-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
          >
            {t('installButton')}
          </button>
        )}
      </div>
      <button
        type="button"
        onClick={dismiss}
        className="shrink-0 px-1 text-lg leading-none text-muted hover:text-foreground"
        aria-label={t('dismiss')}
      >
        ×
      </button>
    </div>
  )
}

// Always-available instructions for Settings.
export function InstallInstructions() {
  const t = useTranslations('install')
  const state = useInstallState()

  if (state === null) return null
  if (state === 'installed') return <p className="text-sm text-confident">{t('installed')}</p>
  if (state === 'android') {
    return (
      <button
        type="button"
        onClick={() => promptAndroidInstall('settings')}
        className="rounded-lg bg-confident/10 px-3 py-1.5 text-sm font-semibold text-confident ring-1 ring-confident/30 transition hover:bg-confident/15"
      >
        {t('installButton')}
      </button>
    )
  }
  if (state === 'ios') return <IosSteps />
  return <p className="text-sm text-muted">{t('otherDevice')}</p>
}

function IosSteps() {
  const t = useTranslations('install')
  return (
    <ol className="mt-1.5 space-y-1 text-sm text-muted">
      <li className="flex items-center gap-1.5">
        <span>1.</span>
        <span>{t('iosStep1')}</span>
        <ShareIcon />
      </li>
      <li>2. {t('iosStep2')}</li>
    </ol>
  )
}

// The iOS share symbol: a square with an arrow pointing up.
function ShareIcon() {
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-foreground">
      <path d="M12 15V3" />
      <path d="M8 7l4-4 4 4" />
      <path d="M6 11H5a1 1 0 00-1 1v8a1 1 0 001 1h14a1 1 0 001-1v-8a1 1 0 00-1-1h-1" />
    </svg>
  )
}
