'use client'

import { useSyncExternalStore } from 'react'

// The default speed for read-aloud audio, chosen in Settings and kept on
// this device. Slow plays the same recording at 75% speed.
export type AudioSpeed = 'normal' | 'slow'

const KEY = 'civics:audio-speed'
const EVENT = 'civics:audio-speed-change'

export const SLOW_RATE = 0.75

export function getAudioSpeed(): AudioSpeed {
  if (typeof window === 'undefined') return 'normal'
  return localStorage.getItem(KEY) === 'slow' ? 'slow' : 'normal'
}

export function setAudioSpeed(speed: AudioSpeed) {
  localStorage.setItem(KEY, speed)
  window.dispatchEvent(new Event(EVENT))
}

function subscribe(callback: () => void) {
  window.addEventListener(EVENT, callback)
  window.addEventListener('storage', callback)
  return () => {
    window.removeEventListener(EVENT, callback)
    window.removeEventListener('storage', callback)
  }
}

export function useAudioSpeed(): AudioSpeed {
  return useSyncExternalStore(subscribe, getAudioSpeed, () => 'normal')
}
