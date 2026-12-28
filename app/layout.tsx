import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import { cookies } from 'next/headers'
import { ClerkProvider } from '@clerk/nextjs'
import { NextIntlClientProvider } from 'next-intl'
import { PostHogProvider } from '@/components/posthog-provider'
import { OfflineSync } from '@/components/offline-sync'
import { TapFeedback } from '@/components/tap-feedback'
import { OfflineBanner } from '@/components/offline-banner'
import { ServiceWorkerRegister } from '@/components/sw-register'
import { organizationJsonLd, jsonLdScript } from '@/lib/structured-data'
import { clerkAppearance } from '@/lib/clerk-appearance'
import { getClerkLocalization } from '@/lib/clerk-localization'
import { getLocale } from 'next-intl/server'
import './globals.css'

// Fonts are committed in app/fonts (latin subset, from @fontsource) rather than
// fetched from Google at build time: that fetch fails intermittently on Vercel
// and was breaking deploys.
const newsreader = localFont({
  variable: '--font-newsreader',
  src: [
    { path: './fonts/newsreader-latin-500-normal.woff2', weight: '500', style: 'normal' },
    { path: './fonts/newsreader-latin-600-normal.woff2', weight: '600', style: 'normal' },
    { path: './fonts/newsreader-latin-700-normal.woff2', weight: '700', style: 'normal' },
  ],
  display: 'swap',
})

const publicSans = localFont({
  variable: '--font-public-sans',
  src: [
    { path: './fonts/public-sans-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: './fonts/public-sans-latin-500-normal.woff2', weight: '500', style: 'normal' },
    { path: './fonts/public-sans-latin-600-normal.woff2', weight: '600', style: 'normal' },
    { path: './fonts/public-sans-latin-700-normal.woff2', weight: '700', style: 'normal' },
  ],
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL('https://civicsstudy.com'),
  title: 'Citizenship Test Practice 2026: Mock Interview | Civics Study',
  description:
    'Practice the 128 questions of the 2025 civics test out loud. Mock interviews stop at 12 right or 9 wrong. Free to start, in English and Spanish.',
  applicationName: 'Civics Study',
  alternates: { canonical: '/' },
  openGraph: {
    title: 'Citizenship Test Practice 2026: Mock Interview | Civics Study',
    description:
      'Practice the 128 questions of the 2025 civics test out loud. Mock interviews stop at 12 right or 9 wrong. Free to start, in English and Spanish.',
    type: 'website',
    url: 'https://civicsstudy.com',
    images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'Civics Study — Citizenship Test Prep' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Citizenship Test Practice 2026: Mock Interview | Civics Study',
    description:
      'Practice the 128 questions of the 2025 civics test out loud. Mock interviews stop at 12 right or 9 wrong. Free to start, in English and Spanish.',
    images: ['/opengraph-image'],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Civics Study',
    startupImage: ['/icons/apple-icon-180.png'],
  },
  icons: {
    icon: [
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/icons/apple-icon-180.png', sizes: '180x180' }],
  },
}

export const viewport: Viewport = {
  themeColor: '#F3EDE1',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
}

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [cookieStore, locale] = await Promise.all([cookies(), getLocale()])
  const fontSizeCookie = cookieStore.get('civics:font-size')?.value
  const fontSizeClass = fontSizeCookie === 'larger' ? ' font-larger' : fontSizeCookie === 'large' ? ' font-large' : ''

  return (
    <ClerkProvider appearance={clerkAppearance} localization={getClerkLocalization(locale)}>
      <html
        lang={locale}
        className={`${newsreader.variable} ${publicSans.variable} h-full antialiased${fontSizeClass}`}
        suppressHydrationWarning
      >
        <body className="min-h-full bg-background text-foreground">
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={jsonLdScript(organizationJsonLd)}
          />
          <NextIntlClientProvider>
            <PostHogProvider>
              <OfflineSync />
              <TapFeedback />
              <ServiceWorkerRegister />
              <OfflineBanner />
              {children}
            </PostHogProvider>
          </NextIntlClientProvider>
        </body>
      </html>
    </ClerkProvider>
  )
}
