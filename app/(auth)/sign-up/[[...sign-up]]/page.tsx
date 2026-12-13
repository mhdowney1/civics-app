import { SignUp } from '@clerk/nextjs'
import { clerkAppearance } from '@/lib/clerk-appearance'

export const metadata = { title: 'Sign up · Civics Study' }

export default function Page() {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-16">
      <SignUp appearance={clerkAppearance} />
    </main>
  )
}
