'use client'

import { useEffect, useState } from 'react'
import { CheckoutButton } from '@/components/checkout-button'

// Phone-only buy bar pinned to the bottom of the landing page. Hidden while
// the hero buy box (id = watchId) is on screen or below it, and slides up
// once the visitor has scrolled past it, so only one buy button shows at a time.
export function StickyBuyBar({
  watchId,
  children,
}: {
  watchId: string
  // Price and "one-time" label, rendered on the server.
  children: React.ReactNode
}) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const target = document.getElementById(watchId)
    if (!target || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry) return
      // Show only after the buy box has scrolled up off the top of the screen.
      setVisible(!entry.isIntersecting && entry.boundingClientRect.top < 0)
    })
    observer.observe(target)
    return () => observer.disconnect()
  }, [watchId])

  return (
    <div
      aria-hidden={!visible}
      inert={!visible}
      className={`fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 px-5 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] pt-3 backdrop-blur transition-transform duration-300 ease-out sm:hidden ${
        visible ? 'translate-y-0' : 'translate-y-full'
      }`}
    >
      <div className="flex items-center gap-4">
        <div className="shrink-0">{children}</div>
        <CheckoutButton placement="sticky" className="py-3.5" />
      </div>
    </div>
  )
}
