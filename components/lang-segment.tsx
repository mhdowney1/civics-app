'use client'

import { useLanguage, type Lang } from '@/lib/use-language'

// EN / ES pill switch.
function LangSegmentView({ lang, onToggle }: { lang: Lang; onToggle: () => void }) {
  return (
    <div className="flex items-center rounded-full border border-border bg-card p-0.5 text-xs font-semibold tracking-wider">
      {(['en', 'es'] as const).map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => lang !== l && onToggle()}
          className={`rounded-full px-2.5 py-0.5 transition ${
            lang === l
              ? 'bg-foreground text-background'
              : 'text-muted hover:text-foreground'
          }`}
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  )
}

// Self-contained version that reads and switches the language itself.
export function LangSegment() {
  const [lang, toggle] = useLanguage()
  return <LangSegmentView lang={lang} onToggle={toggle} />
}

export { LangSegmentView }
