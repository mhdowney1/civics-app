import Image from 'next/image'
import Link from 'next/link'
import { auth } from '@clerk/nextjs/server'
import { getLocale, getTranslations } from 'next-intl/server'
import { CaptureRefParam } from '@/components/share-score'
import { LandingHeader } from '@/components/landing-header'
import { LandingPrice, LandingPriceText } from '@/components/price-text'
import { BuyBox, Check } from '@/components/buy-box'
import { CheckoutButton } from '@/components/checkout-button'
import { StickyBuyBar } from '@/components/sticky-buy-bar'
import { isPaid } from '@/lib/server-access'
import { isExpressCheckoutEnabled } from '@/lib/express-checkout'
import { getAnonymousDistinctId } from '@/lib/posthog-distinct-id'
import { getQuestionById } from '@/lib/questions'
import { DEFAULT_PRICE_VARIANT, PRICE_VARIANTS } from '@/lib/pricing'
import { CONTACT_EMAIL } from '@/lib/contact'

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebApplication',
      name: 'Civics Study',
      publisher: { '@id': 'https://civicsstudy.com/#organization' },
      url: 'https://civicsstudy.com',
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'Web',
      offers: [
        { '@type': 'Offer', name: 'Free study mode', price: '0', priceCurrency: 'USD' },
        {
          '@type': 'Offer',
          name: 'Full access (one-time)',
          price: (PRICE_VARIANTS[DEFAULT_PRICE_VARIANT].cents / 100).toFixed(2),
          priceCurrency: 'USD',
        },
      ],
      description:
        'The oral-format practice tool for the 128-question 2025 USCIS civics test. Mock interviews that stop at 12 correct or 9 wrong, audio playback, and progress tracking.',
    },
    {
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'How many questions are on the USCIS civics test?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'There are 128 official USCIS civics questions. During your naturalization interview, the officer will ask up to 20 of them.',
          },
        },
        {
          '@type': 'Question',
          name: 'How many questions do I need to answer correctly to pass?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'You need to answer 12 out of 20 questions correctly to pass the civics test during your naturalization interview.',
          },
        },
        {
          '@type': 'Question',
          name: 'What is the 65/20 rule for the citizenship test?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'If you are 65 years or older and have been a lawful permanent resident for 20 or more years, you only need to study 20 specially marked civics questions. The officer asks 10, and you need 6 correct to pass.',
          },
        },
        {
          '@type': 'Question',
          name: 'Is the USCIS civics test oral or written?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'The USCIS civics test is oral. A USCIS officer asks you questions and you answer them out loud. This app is designed to practice the oral format — one question at a time, no multiple choice.',
          },
        },
      ],
    },
    {
      '@type': 'Person',
      name: 'Michael Downey',
      url: 'https://vampcreatives.com',
      description:
        'Built this app while studying for his own USCIS naturalization interview. Originally from Ireland. Practiced with this app for two weeks and passed the civics test 12 out of 12 in May 2026.',
    },
  ],
}

export default async function LandingPage() {
  const [{ userId }, t, locale] = await Promise.all([
    auth(),
    getTranslations('landing'),
    getLocale(),
  ])
  const paid = userId ? await isPaid(userId) : false
  const expressEnabled = paid
    ? false
    : await isExpressCheckoutEnabled(userId ?? (await getAnonymousDistinctId()) ?? 'anonymous')

  const demo = getQuestionById(2)
  const demoQuestion = locale === 'es' ? demo?.questionEs : demo?.question
  const tryFree = { href: '/study', label: t('hero.tryFree') }

  const steps = [1, 2, 3, 4].map((n) => ({
    n,
    title: t(`howItWorks.step${n}Title`),
    body: t(`howItWorks.step${n}Body`),
  }))
  const faqs = [1, 2, 3, 4, 5].map((n) => ({ q: t(`faq.q${n}`), a: t(`faq.a${n}`) }))
  const features = [1, 2, 3, 4].map((n) => t(`pricing.feature${n}`))

  return (
    <main className={`relative min-h-screen ${paid ? '' : 'pb-28 sm:pb-0'}`}>
      <CaptureRefParam />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <LandingHeader />

      {/* Hero: headline on the left, purchase on the right (stacked on mobile) */}
      <section className="mx-auto grid max-w-5xl items-center gap-10 px-5 pb-14 pt-4 sm:pt-10 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
        <div>
          <p className="inline-block rounded-full bg-card px-3 py-1.5 text-sm font-semibold text-foreground ring-1 ring-border">
            {t('hero.badge')}
          </p>
          <h1 className="mt-5 font-display text-[2.6rem] font-semibold leading-[1.02] tracking-tight sm:text-6xl">
            {t('hero.h1')} <span className="italic">{t('hero.h1Accent')}</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">{t('hero.sub')}</p>
        </div>

        <div id="hero-buy" className="rounded-3xl border border-border bg-card p-6 shadow-[0_24px_60px_rgba(22,35,63,0.10)] sm:p-7">
          {paid ? (
            <Link
              href="/dashboard"
              className="block rounded-2xl bg-primary px-6 py-4 text-center text-base font-semibold text-primary-foreground transition hover:opacity-90"
            >
              {t('hero.ctaDashboard')}
            </Link>
          ) : (
            <>
              <div className="mb-5 flex items-baseline gap-3">
                <span className="font-display text-5xl font-semibold tracking-tight">
                  <LandingPrice />
                </span>
                <span className="text-sm text-muted">{t('hero.priceSub')}</span>
              </div>
              <BuyBox placement="hero" expressEnabled={expressEnabled} showTrust tryFree={tryFree} />
            </>
          )}
        </div>
      </section>

      {/* Demo question card */}
      <section className="bg-card/60">
        <div className="mx-auto grid max-w-5xl items-center gap-10 px-5 py-14 lg:grid-cols-2">
          <h2 className="font-display text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
            {t('demo.h2')}
          </h2>
          <div
            aria-hidden="true"
            className="flex flex-col gap-4 rounded-3xl border border-border bg-card p-6 shadow-[0_16px_44px_rgba(22,35,63,0.08)]"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-muted">{t('demo.label')}</span>
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-background">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M11 5L6 9H3v6h3l5 4V5z" />
                  <path d="M15.5 8.5a5 5 0 010 7" />
                  <path d="M18.5 5.5a9 9 0 010 13" />
                </svg>
              </span>
            </div>
            <p className="font-display text-2xl font-semibold leading-snug">{demoQuestion}</p>
            <p className="flex items-center gap-2.5 rounded-xl bg-background px-4 py-3 text-muted">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="9" y="3" width="6" height="11" rx="3" />
                <path d="M5 11a7 7 0 0014 0" />
                <path d="M12 18v3" />
              </svg>
              {t('demo.say')}
            </p>
            <div className="rounded-xl bg-primary py-3 text-center font-semibold text-primary-foreground">
              {t('demo.reveal')}
            </div>
            <div className="grid grid-cols-2 gap-2.5 text-sm font-semibold">
              <div className="rounded-xl border-2 border-confident py-2.5 text-center text-confident">
                {t('demo.confident')}
              </div>
              <div className="rounded-xl border-2 border-needs-practice py-2.5 text-center text-needs-practice">
                {t('demo.needsPractice')}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="mx-auto max-w-5xl px-5 py-10">
        <dl className="grid grid-cols-3 divide-x divide-border rounded-2xl border border-border bg-card text-center">
          {[
            { value: '128', label: t('stats.label1') },
            { value: '20', label: t('stats.label2') },
            { value: '12', label: t('stats.label3') },
          ].map((stat) => (
            <div key={stat.value} className="flex flex-col-reverse gap-1 px-2 py-5">
              <dt className="text-sm leading-snug text-muted">{stat.label}</dt>
              <dd className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">{stat.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Multiple choice vs the real interview */}
      <section className="mx-auto max-w-5xl px-5 pb-14">
        <h2 className="max-w-2xl font-display text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
          {t('problem.h2')}
        </h2>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-border p-5">
            <p className="text-xs font-bold uppercase tracking-[0.1em] text-muted">{t('problem.mostApps')}</p>
            <ul className="mt-3 space-y-2 text-muted">
              {[t('problem.bad1'), t('problem.bad2'), t('problem.bad3')].map((item) => (
                <li key={item} className="flex items-center gap-2.5">
                  <span aria-hidden="true" className="text-sm">✕</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl bg-primary p-5 text-primary-foreground">
            <p className="text-xs font-bold uppercase tracking-[0.1em] text-accent">{t('problem.yourInterview')}</p>
            <ul className="mt-3 space-y-2 font-semibold">
              {[t('problem.good1'), t('problem.good2'), t('problem.good3')].map((item) => (
                <li key={item} className="flex items-center gap-2.5">
                  <Check className="text-accent" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-card/60">
        <div className="mx-auto max-w-5xl px-5 py-14">
          <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">{t('howItWorks.h2')}</h2>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step) => (
              <li key={step.n} className="rounded-2xl border border-border bg-card p-5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                  {step.n}
                </span>
                <h3 className="mt-3 font-sans text-base font-bold">{step.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Founder and pricing */}
      <section className="mx-auto grid max-w-5xl gap-5 px-5 py-14 lg:grid-cols-2">
        <figure className="flex flex-col justify-between gap-6 rounded-3xl border border-border bg-card p-7">
          <blockquote className="font-display text-xl leading-snug sm:text-2xl">“{t('founder.quote')}”</blockquote>
          <figcaption className="flex items-center gap-3">
            <Image src="/michael.jpg" alt="" width={48} height={48} className="shrink-0 rounded-full" />
            <span>
              <span className="block font-semibold">{t('founder.name')}</span>
              <span className="block text-sm text-muted">{t('founder.role')}</span>
              <span className="mt-1 flex items-center gap-1.5 text-sm text-muted">
                <IrishFlag />
                {t('founder.origin')}
              </span>
            </span>
          </figcaption>
        </figure>

        {!paid && (
          <div className="flex flex-col gap-5 rounded-3xl bg-primary p-7 text-primary-foreground">
            <p className="text-xs font-bold uppercase tracking-[0.1em] text-accent">{t('pricing.label')}</p>
            <p className="flex items-baseline gap-3">
              <span className="font-display text-5xl font-semibold tracking-tight">
                <LandingPrice />
              </span>
              <span className="text-sm opacity-80">{t('pricing.priceSub')}</span>
            </p>
            <ul className="space-y-2.5">
              {features.map((feature) => (
                <li key={feature} className="flex items-center gap-2.5">
                  <Check className="text-accent" />
                  {feature}
                </li>
              ))}
            </ul>
            <CheckoutButton placement="pricing" variant="inverse" />
            <p className="text-sm opacity-80">
              <LandingPriceText messageKey="pricing.footnote" />
            </p>
          </div>
        )}
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-5xl px-5 pb-14">
        <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">{t('faq.h2')}</h2>
        <dl className="mt-6 grid gap-x-10 sm:grid-cols-2">
          {faqs.map((faq) => (
            <div key={faq.q} className="border-t border-border py-5">
              <dt className="font-bold">{faq.q}</dt>
              <dd className="mt-1.5 leading-relaxed text-muted">{faq.a}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Footer */}
      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-5xl flex-wrap gap-x-4 gap-y-2 px-5 py-8 text-sm text-muted">
          <span>{t('footer.disclaimer')}</span>
          <Link href="/guides" className="underline underline-offset-2 hover:text-foreground">
            {t('footer.guides')}
          </Link>
          <Link href="/civics-questions" className="underline underline-offset-2 hover:text-foreground">
            {t('footer.questions')}
          </Link>
          <Link href="/privacy" className="underline underline-offset-2 hover:text-foreground">
            {t('footer.privacy')}
          </Link>
          <Link href="/terms" className="underline underline-offset-2 hover:text-foreground">
            {t('footer.terms')}
          </Link>
          <a href={`mailto:${CONTACT_EMAIL}`} className="underline underline-offset-2 hover:text-foreground">
            {CONTACT_EMAIL}
          </a>
          <span>
            {t('footer.builtBy')}{' '}
            <a
              href="https://vampcreatives.com"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-foreground"
            >
              Vamp Creatives
            </a>
          </span>
        </div>
      </footer>

      {/* Sticky buy bar on phones, shown once the hero buy box is scrolled past */}
      {!paid && (
        <StickyBuyBar watchId="hero-buy">
          <p className="font-display text-xl font-semibold leading-none">
            <LandingPrice />
          </p>
          <p className="mt-1 text-xs text-muted">{t('sticky.priceSub')}</p>
        </StickyBuyBar>
      )}
    </main>
  )
}

// Inline SVG rather than the flag emoji, which Windows shows as the letters "IE".
function IrishFlag() {
  return (
    <svg aria-hidden="true" width="18" height="12" viewBox="0 0 3 2" className="shrink-0 rounded-[2px] ring-1 ring-border">
      <rect width="1" height="2" x="0" fill="#169B62" />
      <rect width="1" height="2" x="1" fill="#FFFFFF" />
      <rect width="1" height="2" x="2" fill="#FF883E" />
    </svg>
  )
}
