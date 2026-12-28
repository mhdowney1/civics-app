'use client'

import { useEffect } from 'react'
import { haptic } from '@/lib/haptics'

const TAPPABLE = 'button, a[href], [role="button"], [role="tab"], summary, label'

// Gives every button and link a light tap vibration where the phone can
// vibrate, and turns on CSS
// :active pressed states in Safari on iPhone (which ignores :active unless
// the page listens for touches). Elements that play their own vibration,
// such as the Got it buttons, opt out with data-haptic="none".
export function TapFeedback() {
  useEffect(() => {
    const noop = () => {}
    function onClick(e: MouseEvent) {
      if (!e.isTrusted) return
      const el = (e.target as Element | null)?.closest?.(TAPPABLE)
      if (!el) return
      if (el.closest('[data-haptic="none"]')) return
      if ((el as HTMLButtonElement).disabled) return
      haptic('tap')
    }
    document.addEventListener('touchstart', noop, { passive: true })
    document.addEventListener('click', onClick, true)
    return () => {
      document.removeEventListener('touchstart', noop)
      document.removeEventListener('click', onClick, true)
    }
  }, [])
  return null
}
