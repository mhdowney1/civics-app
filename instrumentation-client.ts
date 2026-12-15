export { captureRouterTransitionStart as onRouterTransitionStart } from '@sentry/nextjs'

import './sentry.client.config'

import posthog from 'posthog-js'

posthog.init(process.env.NEXT_PUBLIC_POSTHOG_KEY!, {
  api_host: '/ingest',
  ui_host: 'https://us.posthog.com',
  defaults: '2026-01-30',
  capture_exceptions: true,
  // Session recordings never include what people type (ZIP codes, interview
  // dates, messages). Also set in PostHog's project settings.
  session_recording: { maskAllInputs: true },
  debug: process.env.NODE_ENV === 'development',
})
