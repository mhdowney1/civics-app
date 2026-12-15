import 'server-only'
import { createHash, timingSafeEqual } from 'node:crypto'

// Vercel sends `Authorization: Bearer <CRON_SECRET>` with scheduled requests.
// With no secret set, every request is refused.
export function isCronRequest(req: Request): boolean {
  if (process.env.NODE_ENV === 'development') return true
  const secret = process.env.CRON_SECRET
  if (!secret) return false
  const digest = (value: string) => createHash('sha256').update(value).digest()
  return timingSafeEqual(
    digest(req.headers.get('authorization') ?? ''),
    digest(`Bearer ${secret}`),
  )
}
