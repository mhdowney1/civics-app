import { NextResponse } from 'next/server'
import { isValidUnsubscribe, stopReminders } from '@/lib/reminders'

// Called by the button on /unsubscribe, and directly by mail apps (one-click
// unsubscribe). POST only: mail scanners open links, and that must not
// unsubscribe anyone.
export async function POST(req: Request) {
  const params = new URL(req.url).searchParams
  const userId = params.get('u') ?? ''
  if (!isValidUnsubscribe(userId, params.get('t') ?? '')) {
    return NextResponse.json({ error: 'Invalid link' }, { status: 400 })
  }
  await stopReminders(userId)
  return NextResponse.json({ ok: true })
}
