// Short vibrations for taps and answers.
//
// Android browsers support navigator.vibrate. Safari on iPhone doesn't, but
// since iOS 18 it plays the system tap vibration when an
// <input type="checkbox" switch> is toggled, so we toggle a hidden one.
// That only works inside a tap, so call haptic() straight from an event
// handler, never from a timer. Apple doesn't document the switch trick; if
// it stops working the tap is simply silent.

export type HapticKind = 'tap' | 'success' | 'warning' | 'celebrate'

const STORAGE_KEY = 'civics:haptics'

const VIBRATE_PATTERNS: Record<HapticKind, number | number[]> = {
  tap: 8,
  success: [12, 60, 18],
  warning: [30, 50, 30],
  celebrate: [20, 60, 20, 60, 40],
}

// How many switch toggles to play on iPhone for each kind.
const IOS_PULSES: Record<HapticKind, number> = {
  tap: 1,
  success: 2,
  warning: 2,
  celebrate: 3,
}

export function hapticsEnabled(): boolean {
  if (typeof window === 'undefined') return false
  return localStorage.getItem(STORAGE_KEY) !== 'off'
}

const CHANGE_EVENT = 'civics:haptics-change'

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

// iPhone and iPad, including iPads that report themselves as a Mac.
function isIOS(): boolean {
  if (typeof navigator === 'undefined') return false
  return /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
}

// A fresh hidden switch for each pulse: toggling it plays the system tap.
function iosPulse() {
  const label = document.createElement('label')
  label.setAttribute('aria-hidden', 'true')
  label.style.display = 'none'
  const input = document.createElement('input')
  input.type = 'checkbox'
  input.setAttribute('switch', '')
  label.appendChild(input)
  document.head.appendChild(label)
  label.click()
  document.head.removeChild(label)
}

export function haptic(kind: HapticKind = 'tap') {
  if (!hapticsEnabled()) return
  try {
    // Checked first: newer iOS may define navigator.vibrate as a no-op.
    if (isIOS()) {
      // Toggles in the same tap play as one, so the extra pulses are spaced
      // out. iOS still honours them for a moment after the tap.
      iosPulse()
      for (let i = 1; i < IOS_PULSES[kind]; i++) {
        setTimeout(iosPulse, i * 90)
      }
      return
    }
    if (typeof navigator.vibrate === 'function') navigator.vibrate(VIBRATE_PATTERNS[kind])
  } catch {
    // Vibration is a nicety; never let it break a tap.
  }
}
