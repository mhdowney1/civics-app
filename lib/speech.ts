'use client'

import type { Lang } from './use-language'
import { SLOW_RATE, getAudioSpeed } from './audio-speed'

// Plays text with the app's voice (/api/tts), falling back to the browser's
// own speech. Slow plays the same recording at 75% speed; left out, it
// follows the speed chosen in Settings.
const cache = new Map<string, string>()
let current: HTMLAudioElement | null = null

export function stopSpeech() {
  current?.pause()
  current = null
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel()
}

export async function speak(text: string, { lang = 'en', slow }: { lang?: Lang; slow?: boolean } = {}): Promise<void> {
  stopSpeech()
  const isSlow = slow ?? getAudioSpeed() === 'slow'
  const key = `${lang}:${text}`
  try {
    let url = cache.get(key)
    if (!url) {
      const res = await fetch(`/api/tts?text=${encodeURIComponent(text)}&lang=${lang}`)
      if (!res.ok) throw new Error('tts failed')
      url = URL.createObjectURL(await res.blob())
      cache.set(key, url)
    }
    const audio = new Audio(url)
    audio.playbackRate = isSlow ? SLOW_RATE : 1
    current = audio
    await new Promise<void>((resolve) => {
      audio.onended = () => resolve()
      audio.onerror = () => resolve()
      audio.play().catch(() => resolve())
    })
  } catch {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
    await new Promise<void>((resolve) => {
      const u = new SpeechSynthesisUtterance(text)
      u.rate = isSlow ? 0.7 : 0.95
      u.lang = lang === 'es' ? 'es-US' : 'en-US'
      u.onend = () => resolve()
      u.onerror = () => resolve()
      window.speechSynthesis.speak(u)
    })
  }
}
