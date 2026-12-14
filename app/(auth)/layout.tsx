import Link from 'next/link'
import { Wordmark } from '@/components/wordmark'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="w-full border-b border-border pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex max-w-5xl px-6 py-3">
          <Link href="/" aria-label="Civics Study home">
            <Wordmark className="text-lg" />
          </Link>
        </div>
      </header>
      {children}
    </div>
  )
}
