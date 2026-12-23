import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { getLocale, getTranslations } from 'next-intl/server'
import { SiteFooter } from '@/components/site-footer'
import { CONTACT_EMAIL, REFUND_DAYS } from '@/lib/contact'
import { SITE_URL, jsonLdScript } from '@/lib/structured-data'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('about')
  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
    alternates: { canonical: '/about' },
    openGraph: { title: t('metaTitle'), description: t('metaDescription'), url: `${SITE_URL}/about` },
  }
}

export default async function AboutPage() {
  const [t, locale] = await Promise.all([getTranslations('about'), getLocale()])
  const email = (
    <a href={`mailto:${CONTACT_EMAIL}`} className="underline underline-offset-2 hover:text-confident">
      {CONTACT_EMAIL}
    </a>
  )

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    url: `${SITE_URL}/about`,
    mainEntity: {
      '@type': 'Person',
      name: 'Michael Downey',
      description: 'Founder of Civics Study. Passed his US citizenship interview in May 2026.',
      image: `${SITE_URL}/michael.jpg`,
    },
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(jsonLd)} />
      <main className="mx-auto max-w-2xl px-5 py-12">
        <nav className="mb-8 text-xs uppercase tracking-[0.18em] text-muted">
          <Link href="/" className="hover:text-foreground">Civics Study</Link>
        </nav>

        <header className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-center">
          <Image
            src="/michael.jpg"
            alt={t('photoAlt')}
            width={160}
            height={160}
            priority
            className="h-32 w-32 shrink-0 rounded-full object-cover sm:h-40 sm:w-40"
          />
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">{t('eyebrow')}</p>
            <h1 className="mt-2 font-display text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
              {t('title')}
            </h1>
          </div>
        </header>

        <p className="mb-10 text-lg leading-relaxed text-foreground">{t('lead')}</p>

        <section className="mb-10">
          <h2 className="mb-3 font-display text-xl font-semibold tracking-tight">{t('storyHeading')}</h2>
          <div className="space-y-3 leading-relaxed text-foreground">
            <p>{t('story1')}</p>
            <p>{t('story2')}</p>
          </div>
        </section>

        <section className="mb-10">
          <h2 className="mb-3 font-display text-xl font-semibold tracking-tight">{t('howHeading')}</h2>
          <ul className="list-disc space-y-2 pl-5 leading-relaxed text-foreground">
            <li>{t('how1')}</li>
            <li>{t('how2')}</li>
            <li>{t('how3')}</li>
            <li>{t('how4')}</li>
          </ul>
        </section>

        <section className="mb-10 rounded-2xl border border-border bg-card p-5">
          <h2 className="mb-2 font-display text-lg font-semibold">{t('honestHeading')}</h2>
          <div className="space-y-2 text-sm leading-relaxed text-muted">
            <p>{t('honest1')}</p>
            <p>{t('honest2', { days: REFUND_DAYS })}</p>
          </div>
        </section>

        <section className="mb-10">
          <h2 className="mb-3 font-display text-xl font-semibold tracking-tight">{t('contactHeading')}</h2>
          <p className="leading-relaxed text-foreground">{t.rich('contact', { email: () => email })}</p>
        </section>

        <Link
          href={locale === 'es' ? '/sign-up?lang=es' : '/sign-up'}
          className="inline-block rounded-xl bg-primary px-6 py-3 font-display text-sm font-semibold text-primary-foreground transition hover:opacity-90"
        >
          {t('cta')} →
        </Link>
      </main>
      <SiteFooter />
    </>
  )
}
