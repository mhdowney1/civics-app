import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'
import {
  AD_COOKIE_MAX_AGE_SECONDS,
  META_CLICK_COOKIE,
  hasPrivacySignal,
  metaClickValue,
} from '@/lib/ad-attribution'

// /billing and /billing/complete are public: anyone can pay first and get
// their account afterwards.
const isProtectedRoute = createRouteMatcher([
  '/dashboard(.*)',
  '/test(.*)',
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

  // Landing from a Meta ad: remember the click so a purchase can be reported.
  if (process.env.META_PIXEL_ID && !hasPrivacySignal(req.headers)) {
    const click = metaClickValue(
      req.nextUrl.searchParams,
      req.cookies.get(META_CLICK_COOKIE)?.value,
    )
    if (click) {
      const res = NextResponse.next()
      res.cookies.set(META_CLICK_COOKIE, click, {
        path: '/',
        maxAge: AD_COOKIE_MAX_AGE_SECONDS,
        sameSite: 'lax',
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
      })
      return res
    }
  }
})

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
}
