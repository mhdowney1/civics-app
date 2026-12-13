import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'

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
  if (isProtectedRoute(req)) {
    await auth.protect()
  }
})

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
}
