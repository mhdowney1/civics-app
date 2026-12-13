import { SignIn } from '@clerk/nextjs'
import { clerkAppearance } from '@/lib/clerk-appearance'

export const metadata = { title: 'Sign in · Civics Study' }

export default function Page() {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-16">
      <SignIn appearance={clerkAppearance} />
    </main>
  )
}
