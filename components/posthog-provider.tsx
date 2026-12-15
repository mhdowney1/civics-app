'use client'

import { useEffect } from 'react'
import posthog from 'posthog-js'
import { useUser } from '@clerk/nextjs'
import { isStandalone } from '@/components/install-prompt'

export function PostHogProvider({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PostHogIdentify />
      {children}
    </>
  )
}

function PostHogIdentify() {
  const { user, isSignedIn } = useUser()

  // Tag every event with whether this is the installed app, so installs can be
  // compared with browser use.
  useEffect(() => {
    if (!posthog.__loaded) return
    posthog.register({ display_mode: isStandalone() ? 'standalone' : 'browser' })
  }, [])

  useEffect(() => {
    if (!posthog.__loaded) return
    if (isSignedIn && user) {
      posthog.identify(user.id, {
        email: user.primaryEmailAddress?.emailAddress,
      })
    } else if (isSignedIn === false && posthog.get_property('$user_state') === 'identified') {
      // Only reset after a real sign-out. isSignedIn is undefined while Clerk
      // loads; resetting then gave anonymous visitors a new distinct ID on
      // every page load, which breaks funnels and price-test assignment.
      posthog.reset()
    }
  }, [isSignedIn, user])

  return null
}
