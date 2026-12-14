import { SignUp } from '@clerk/nextjs'
import { getTranslations } from 'next-intl/server'
import { clerkAppearance } from '@/lib/clerk-appearance'
import { Check } from '@/components/buy-box'

export const metadata = { title: 'Sign up · Civics Study' }

export default async function Page() {
  const t = await getTranslations('auth')
  const benefits = [t('benefit1'), t('benefit2'), t('benefit3')]

  return (
    <main className="mx-auto grid w-full max-w-5xl flex-1 items-center gap-12 px-6 py-12 lg:grid-cols-2 lg:py-16">
      {/* What the free account gives you: beside the form on desktop only. */}
      <section className="hidden lg:block">
        <h1 className="font-display text-4xl font-semibold leading-tight tracking-tight">{t('panelTitle')}</h1>
        <ul className="mt-6 space-y-4 text-lg">
          {benefits.map((benefit) => (
            <li key={benefit} className="flex items-start gap-3">
              <Check className="mt-1.5 text-confident" />
              {benefit}
            </li>
          ))}
        </ul>
        <p className="mt-8 text-muted">{t('panelNote')}</p>
      </section>
      <div className="flex justify-center lg:justify-end">
        <SignUp appearance={clerkAppearance} />
      </div>
    </main>
  )
}
