// Short vibrations for taps and answers, on phones whose browser supports
// navigator.vibrate (most Android phones). Safari on iPhone has no way for
// a website to vibrate, so iPhones get none and don't see the setting.

export type HapticKind = 'tap' | 'success' | 'warning' | 'celebrate'

const STORAGE_KEY = 'civics:haptics'
const CHANGE_EVENT = 'civics:haptics-change'

const VIBRATE_PATTERNS: Record<HapticKind, number | number[]> = {
  tap: 8,
  success: [12, 60, 18],
  warning: [30, 50, 30],
  celebrate: [20, 60, 20, 60, 40],
}

// iPhone and iPad, including iPads that report themselves as a Mac. Checked
// because newer iOS may define navigator.vibrate without it doing anything.
function isIOS(): boolean {
  return /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
}

/** Whether this device can vibrate at all. Always false on the server. */
export function hapticsSupported(): boolean {
  if (typeof navigator === 'undefined') return false
  return typeof navigator.vibrate === 'function' && !isIOS()
}

export function hapticsEnabled(): boolean {
  if (typeof window === 'undefined') return false
  return localStorage.getItem(STORAGE_KEY) !== 'off'
}

export function setHapticsEnabled(on: boolean) {
  localStorage.setItem(STORAGE_KEY, on ? 'on' : 'off')
  window.dispatchEvent(new Event(CHANGE_EVENT))
}

/** For useSyncExternalStore: calls back when the setting changes. */
export function subscribeHaptics(callback: () => void) {
  window.addEventListener(CHANGE_EVENT, callback)
  window.addEventListener('storage', callback)
  return () => {
    window.removeEventListener(CHANGE_EVENT, callback)
    window.removeEventListener('storage', callback)
  }
}

export function haptic(kind: HapticKind = 'tap') {
  if (!hapticsSupported() || !hapticsEnabled()) return
  try {
    navigator.vibrate(VIBRATE_PATTERNS[kind])
  } catch {
    // Vibration is a nicety; never let it break a tap.
  }
}
