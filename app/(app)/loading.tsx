// Shown the moment a tab or link inside the app is tapped, while the page
// loads, so a tap always shows something happening.
export default function Loading() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="mx-auto max-w-2xl animate-skeleton px-5 pt-6 sm:pt-10"
    >
      <div className="h-3 w-24 rounded-full bg-card" />
      <div className="mt-4 h-8 w-2/3 rounded-xl bg-card" />
      <div className="mt-8 h-40 rounded-3xl border border-border bg-card" />
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="h-24 rounded-2xl border border-border bg-card" />
        <div className="h-24 rounded-2xl border border-border bg-card" />
      </div>
      <div className="mt-4 h-24 rounded-2xl border border-border bg-card" />
    </div>
  )
}
