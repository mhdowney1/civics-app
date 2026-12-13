'use client'

import { useEffect } from 'react'
import { useAuth } from '@clerk/nextjs'
import { flushQueue } from '@/lib/progress-client'

export function OfflineSync() {
  const { isSignedIn } = useAuth()

  // Answers given before signing in wait in a local queue (the API rejects
  // them while signed out). Upload them as soon as the visitor signs in, so
  // the progress they studied as a guest lands on their new account.
  useEffect(() => {
    if (isSignedIn) void flushQueue()
  }, [isSignedIn])

  useEffect(() => {
    if (typeof window === 'undefined') return

    void flushQueue()

    const onOnline = () => {
      void flushQueue()
    }
    window.addEventListener('online', onOnline)
    return () => window.removeEventListener('online', onOnline)
  }, [])

  return null
}
