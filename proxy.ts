import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'
import {
  AD_COOKIE_MAX_AGE_SECONDS,
  GOOGLE_CLICK_COOKIE,
  META_CLICK_COOKIE,
  googleClickValue,
  hasPrivacySignal,
  metaClickValue,
} from '@/lib/ad-attribution'
import { PAGE_LOCALE_HEADER } from '@/lib/page-locale'

// /billing and /billing/complete are public: anyone can pay first and get
// their account afterwards.
const isProtectedRoute = createRouteMatcher([
  '/dashboard(.*)',
  '/test(.*)',
  // Exact: a prefix would also catch the public /civics-questions pages.
  '/civics',
  '/civics/(.*)',
  '/reading',
  '/writing',
  '/n400',
  '/progress(.*)',
  '/welcome(.*)',
  '/onboarding(.*)',
  '/api/progress(.*)',
])

export default clerkMiddleware(async (auth, req) => {
  // ?lang=es / ?lang=en (for ads and emails): remember the language, then
  // reload the same URL without the parameter. Other parameters such as
  // utm_* are kept.
  const lang = req.nextUrl.searchParams.get('lang')
  if (lang === 'en' || lang === 'es') {
    const url = req.nextUrl.clone()
    url.searchParams.delete('lang')
    const res = NextResponse.redirect(url)
    res.cookies.set('civics:language', lang, { path: '/', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })
    return res
  }

  if (isProtectedRoute(req)) {
    await auth.protect()
  }

  // The public SEO pages have a fixed language whatever the visitor's
  // preference: /es/* is Spanish and /civics-questions/* is English.
  // i18n/request.ts reads this header.
  const { pathname } = req.nextUrl
  const pageLocale =
    pathname === '/es' || pathname.startsWith('/es/')
      ? 'es'
      : pathname.startsWith('/civics-questions')
        ? 'en'
        : null
  const next = () => {
    if (!pageLocale) return NextResponse.next()
    const headers = new Headers(req.headers)
    headers.set(PAGE_LOCALE_HEADER, pageLocale)
    return NextResponse.next({ request: { headers } })
  }

  // Landing from an ad: remember the click so a purchase can be reported.
  if (!hasPrivacySignal(req.headers)) {
    const params = req.nextUrl.searchParams
    const metaClick = process.env.META_PIXEL_ID
      ? metaClickValue(params, req.cookies.get(META_CLICK_COOKIE)?.value)
      : null
    const googleClick = process.env.GOOGLE_ADS_CUSTOMER_ID ? googleClickValue(params) : null

    if (metaClick || googleClick) {
      const res = next()
      const options = {
        path: '/',
        maxAge: AD_COOKIE_MAX_AGE_SECONDS,
        sameSite: 'lax',
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
      } as const
      if (metaClick) res.cookies.set(META_CLICK_COOKIE, metaClick, options)
      if (googleClick) res.cookies.set(GOOGLE_CLICK_COOKIE, googleClick, options)
      return res
    }
  }

  if (pageLocale) return next()
})

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
}
