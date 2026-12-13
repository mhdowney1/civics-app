// "Civics Study." wordmark: Newsreader in ink navy with a federal-red dot.
export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`font-display text-xl font-semibold tracking-tight text-foreground ${className}`}>
      Civics Study<span className="text-brand-red">.</span>
    </span>
  )
}
