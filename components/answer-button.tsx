'use client'

import type { ReactNode } from 'react'

// The two answer buttons in study sessions and mock interviews. The chosen
// one fills in with a check or cross that pops; the other fades back.
// The caller plays its own vibration, so the app-wide tap one is skipped.
export function AnswerButton({
  kind,
  chosen,
  dimmed,
  onClick,
  className = '',
  children,
}: {
  kind: 'right' | 'wrong'
  chosen: boolean
  dimmed: boolean
  onClick: () => void
  className?: string
  children: ReactNode
}) {
  const right = kind === 'right'
  const colors = chosen
    ? right
      ? 'bg-confident text-background ring-confident'
      : 'bg-needs-practice text-background ring-needs-practice'
    : right
      ? 'bg-confident/10 text-confident ring-confident/30 hover:bg-confident/15'
      : 'bg-needs-practice/10 text-needs-practice ring-needs-practice/30 hover:bg-needs-practice/15'
  return (
    <button
      type="button"
      data-haptic="none"
      onClick={onClick}
      aria-pressed={chosen}
      className={`relative flex items-center justify-center gap-2 rounded-2xl px-6 py-4 font-display text-lg font-semibold ring-1 transition duration-150 ${colors} ${
        dimmed ? 'opacity-40' : ''
      } ${className}`}
    >
      {chosen && (
        <svg
          aria-hidden
          className="animate-pop"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {right ? (
            <polyline points="20 6 9 17 4 12" />
          ) : (
            <>
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </>
          )}
        </svg>
      )}
      {children}
    </button>
  )
}
