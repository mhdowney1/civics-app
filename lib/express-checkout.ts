import 'server-only'
import { getPostHogClient } from '@/lib/posthog-server'

// Kill switch: express checkout (Apple Pay / Google Pay / Link buttons) is on
// unless the PostHog flag `express_checkout` exists and is turned off.
export async function isExpressCheckoutEnabled(distinctId: string): Promise<boolean> {
  if (!process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY) return false
  try {
    const enabled = await getPostHogClient().isFeatureEnabled('express_checkout', distinctId)
    return enabled !== false
  } catch {
    return true
  }
}
