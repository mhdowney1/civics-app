'use client'

import { usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useOnline } from '@/lib/use-online'

// A slim strip above every page while the device has no connection, linking
// to the offline study page. It sits in the page flow rather than floating,
// so it never covers the header or the answer buttons.
export function OfflineBanner() {
  const online = useOnline()
  const pathname = usePathname()
  const t = useTranslations('offline')
  if (online || pathname === '/offline') return null

  return (
    <div
      role="status"
      className="flex items-center justify-center gap-3 bg-primary px-4 pt-[calc(0.375rem+env(safe-area-inset-top))] pb-1.5 text-sm text-primary-foreground"
    >
      <span className="h-1.5 w-1.5 animate-pulse-soft rounded-full bg-accent" />
      <span>{t('banner')}</span>
      {/* A plain link: client navigation needs the server, a full page load
          is answered by the service worker. */}
      <a
        href="/offline"
        className="rounded-full bg-primary-foreground px-3 py-0.5 text-xs font-semibold text-primary"
      >
        {t('bannerCta')}
      </a>
    </div>
  )
}
