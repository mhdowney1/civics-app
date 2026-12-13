'use client'

import { useClerk } from '@clerk/nextjs'
import { clerkAppearance } from '@/lib/clerk-appearance'

// Opens Clerk's account panel so the buyer can link Google or Apple for
// one-tap sign-in next time. Optional: email codes work without it.
export function ConnectSignInButton({ label }: { label: string }) {
  const clerk = useClerk()
  return (
    <button
      type="button"
      onClick={() => clerk.openUserProfile({ appearance: clerkAppearance })}
      className="mt-4 w-full rounded-xl border border-border px-4 py-3 text-sm font-semibold transition hover:border-foreground/40"
    >
      {label}
    </button>
  )
}
