'use client'

import Link from 'next/link'
import { UserButton, useUser } from '@clerk/nextjs'
import { useTranslations } from 'next-intl'
import { useLanguage, type Lang } from '@/lib/use-language'
import { clerkAppearance } from '@/lib/clerk-appearance'
import { Wordmark } from '@/components/wordmark'

export function TopNav() {
  const { isSignedIn } = useUser()
  const [lang, toggleLang] = useLanguage()
  const t = useTranslations('nav')

  return (
    <header className="sticky top-0 z-30 w-full border-b border-border bg-background/85 backdrop-blur pt-[env(safe-area-inset-top)]">
      <nav className="mx-auto flex w-full max-w-3xl items-center justify-between px-5 py-3">
        <Link
          href={isSignedIn ? '/dashboard' : '/'}
          aria-label="Civics Study home"
        >
          <Wordmark className="text-lg" />
        </Link>
        <div className="flex items-center gap-4 text-sm text-muted">
          {isSignedIn ? (
            <>
              <Link
                href="/dashboard"
                className="hidden hover:text-foreground sm:inline"
              >
                {t('study')}
              </Link>
              <Link
                href="/progress"
                className="hidden hover:text-foreground sm:inline"
              >
                {t('progress')}
              </Link>
              <Link
                href="/test"
                className="hidden hover:text-foreground sm:inline"
              >
                {t('mockTest')}
              </Link>
              <LangSegment lang={lang} onToggle={toggleLang} />
              <UserButton
            appearance={clerkAppearance}
            userProfileProps={{ appearance: clerkAppearance }}
          >
            <UserButton.MenuItems>
              <UserButton.Link
                label="Settings"
                href="/settings"
                labelIcon={<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>}
              />
            </UserButton.MenuItems>
          </UserButton>
            </>
          ) : (
            <>
              <LangSegment lang={lang} onToggle={toggleLang} />
              <Link
                href="/sign-up"
                className="rounded-full bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground"
              >
                {t('signUp')}
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  )
}

function LangSegment({ lang, onToggle }: { lang: Lang; onToggle: () => void }) {
  return (
    <div className="flex items-center rounded-full border border-border bg-card p-0.5 text-xs font-semibold tracking-wider">
      {(['en', 'es'] as const).map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => lang !== l && onToggle()}
          className={`rounded-full px-2.5 py-0.5 transition ${
            lang === l
              ? 'bg-foreground text-background'
              : 'text-muted hover:text-foreground'
          }`}
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  )
}
