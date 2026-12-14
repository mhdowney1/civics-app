'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'

export function UnsubscribeButton({ query }: { query: string }) {
  const t = useTranslations('unsubscribe')
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle')

  async function unsubscribe() {
    setStatus('sending')
    try {
      const res = await fetch(`/api/unsubscribe?${query}`, { method: 'POST' })
      setStatus(res.ok ? 'done' : 'error')
    } catch {
      setStatus('error')
    }
  }

  if (status === 'done') {
    return (
      <p role="status" className="mt-3 text-muted">
        {t('done')}
      </p>
    )
  }

  return (
    <>
      <p className="mt-3 text-muted">{t('body')}</p>
      <button
        onClick={unsubscribe}
        disabled={status === 'sending'}
        className="mt-8 rounded-2xl bg-primary px-6 py-3.5 font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-60"
      >
        {t('button')}
      </button>
      {status === 'error' && (
        <p role="alert" className="mt-4 text-sm text-needs-practice">
          {t('error')}
        </p>
      )}
    </>
  )
}
