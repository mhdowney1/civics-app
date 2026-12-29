'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useUser } from '@clerk/nextjs'

const icons = {
  study: (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/>
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
    </svg>
  ),
  progress: (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="20" x2="18" y2="10"/>
      <line x1="12" y1="20" x2="12" y2="4"/>
      <line x1="6" y1="20" x2="6" y2="14"/>
    </svg>
  ),
  test: (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/>
      <rect x="9" y="3" width="6" height="4" rx="1"/>
      <line x1="9" y1="12" x2="15" y2="12"/>
      <line x1="9" y1="16" x2="13" y2="16"/>
    </svg>
  ),
  settings: (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3"/>
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
    </svg>
  ),
}

const STUDY_PATHS = ['/dashboard', '/civics', '/study', '/reading', '/writing', '/n400']

// A tab is lit on its own page and the pages under it.
export function isTabActive(href: string, pathname: string): boolean {
  const roots = href === '/dashboard' ? STUDY_PATHS : [href]
  return roots.some((r) => pathname === r || pathname.startsWith(r + '/'))
}

export function BottomNav() {
  const pathname = usePathname()
  const t = useTranslations('bottomNav')
  const { isSignedIn } = useUser()
  // The tab just tapped lights up straight away, before its page arrives.
  const [tapped, setTapped] = useState<{ href: string; from: string } | null>(null)
  const current = tapped && tapped.from === pathname ? tapped.href : pathname

  const links = [
    { href: '/dashboard', label: t('study'), icon: icons.study },
    { href: '/progress', label: t('progress'), icon: icons.progress },
    { href: '/test', label: t('mockTest'), icon: icons.test },
    { href: '/settings', label: t('settings'), icon: icons.settings },
  ]

  // Every tab needs an account, so signed-out visitors (for example on
  // /billing after pay-first checkout) don't get the app menu.
  if (!isSignedIn) return null

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-border bg-background/95 backdrop-blur sm:hidden">
      <div className="flex pb-[env(safe-area-inset-bottom)]">
        {links.map(({ href, label, icon }) => {
          const active = isTabActive(href, current)
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setTapped({ href, from: pathname })}
              aria-current={active ? 'page' : undefined}
              className={`relative flex flex-1 flex-col items-center gap-1 py-2.5 text-xs font-medium ${
                active ? 'text-foreground' : 'text-muted hover:text-foreground'
              }`}
            >
              <span
                aria-hidden
                className={`absolute top-0 h-0.5 w-8 rounded-full bg-confident transition-transform duration-200 ${
                  active ? 'scale-x-100' : 'scale-x-0'
                }`}
              />
              {icon}
              {label}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
