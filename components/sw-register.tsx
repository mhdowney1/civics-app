'use client'

import { useEffect } from 'react'

export function ServiceWorkerRegister() {
  useEffect(() => {
    if (typeof window === 'undefined') return
    if (!('serviceWorker' in navigator)) return
    if (process.env.NODE_ENV !== 'production') return

    const onLoad = () => {
      navigator.serviceWorker
        .register('/sw.js', { scope: '/' })
        .then(() => navigator.serviceWorker.ready)
        .then((reg) => {
          // Refresh the offline study page once per visit, online only, so it
          // matches the latest deploy, language and account.
          if (!navigator.onLine) return
          if (location.pathname === '/offline') return
          const key = 'civics:offline-refreshed'
          const lang = document.documentElement.lang
          if (sessionStorage.getItem(key) === lang) return
          sessionStorage.setItem(key, lang)
          reg.active?.postMessage({ type: 'refresh-offline' })
        })
        .catch(() => {
          /* registration failure is non-fatal */
        })
    }

    if (document.readyState === 'complete') {
      onLoad()
    } else {
      window.addEventListener('load', onLoad, { once: true })
      return () => window.removeEventListener('load', onLoad)
    }
  }, [])

  return null
}
