import 'server-only'
import { cookies } from 'next/headers'

// The anonymous PostHog distinct id from posthog-js's cookie
// (`ph_<project key>_posthog`), so signed-out visitors get the same
// price-test variant on the server as the client shows them.
export async function getAnonymousDistinctId(): Promise<string | null> {
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY
  if (!key) return null
  const raw = (await cookies()).get(`ph_${key}_posthog`)?.value
  if (!raw) return null
  try {
    const parsed = JSON.parse(decodeURIComponent(raw)) as { distinct_id?: unknown }
    const id = parsed.distinct_id
    return typeof id === 'string' && id.length > 0 && id.length <= 200 ? id : null
  } catch {
    return null
  }
}
