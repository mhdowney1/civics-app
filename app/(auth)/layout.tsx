import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import { Wordmark } from '@/components/wordmark'

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const t = await getTranslations('landing.footer')
  return (
    <div className="flex min-h-screen flex-col">
      <header className="w-full border-b border-border pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex max-w-5xl px-6 py-3">
          <Link href="/" aria-label="Civics Study home">
            <Wordmark className="text-lg" />
          </Link>
        </div>
      </header>
      {children}
      <footer className="px-6 pb-8 text-center text-xs text-muted">
        <Link href="/privacy" className="underline hover:text-foreground">
          {t('privacy')}
        </Link>
        {' · '}
        <Link href="/terms" className="underline hover:text-foreground">
          {t('terms')}
        </Link>
      </footer>
    </div>
  )
}
