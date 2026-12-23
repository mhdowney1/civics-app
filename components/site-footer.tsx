import Link from 'next/link'
import { getLocale, getTranslations } from 'next-intl/server'
import { GUIDES } from '@/lib/guides'
import { CONTACT_EMAIL, REFUND_DAYS } from '@/lib/contact'

const FACEBOOK_URL = 'https://www.facebook.com/civicsstudyapp'

type Locale = 'en' | 'es'

// The footer on every public page: links to the rest of the site, the legal
// pages and the USCIS disclaimer. Pages whose language is fixed by their URL
// pass `locale`; `alternateHref` is the same page in the other language.
export async function SiteFooter({
  locale: forced,
  alternateHref,
}: {
  locale?: Locale
  alternateHref?: string
}) {
  const locale: Locale = forced ?? ((await getLocale()) === 'es' ? 'es' : 'en')
  const t = await getTranslations({ locale, namespace: 'siteFooter' })
  const other = locale === 'es' ? 'en' : 'es'
  const switchHref = alternateHref ?? `/?lang=${other}`
  const year = new Date().getFullYear()

  const columns: Array<{ title: string; links: Array<{ href: string; label: string; external?: boolean; lang?: string }> }> = [
    {
      title: t('study'),
      links: [
        locale === 'es'
          ? { href: '/es/preguntas-civicas', label: t('allQuestions') }
          : { href: '/civics-questions', label: t('allQuestions') },
        locale === 'es'
          ? { href: '/civics-questions', label: t('spanishQuestions'), lang: 'en' }
          : { href: '/es/preguntas-civicas', label: t('spanishQuestions'), lang: 'es' },
        { href: '/guides/65-20-rule', label: t('rule6520') },
        { href: locale === 'es' ? '/sign-up?lang=es' : '/sign-up', label: t('practiceFree') },
      ],
    },
    {
      title: t('guides'),
      links: [
        ...GUIDES.map((g) => ({ href: `/guides/${g.slug}`, label: g.title, lang: 'en' })),
        { href: '/guides', label: t('allGuides') },
      ],
    },
    {
      title: t('product'),
      links: [
        { href: '/#hero-buy', label: t('pricing') },
        { href: `mailto:${CONTACT_EMAIL}`, label: t('contact'), external: true },
        { href: FACEBOOK_URL, label: t('facebook'), external: true },
      ],
    },
    {
      title: t('legal'),
      links: [
        { href: '/privacy', label: t('privacy') },
        { href: '/terms', label: t('terms') },
        { href: '/terms#refunds', label: t('refunds') },
      ],
    },
  ]

  return (
    <footer lang={locale} aria-label={t('label')} className="border-t border-border bg-card">
      <div className="mx-auto max-w-5xl px-5 py-10">
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4">
          {columns.map((col) => (
            <nav key={col.title} aria-label={col.title} className="min-w-0">
              <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">{col.title}</h2>
              <ul className="text-sm">
                {col.links.map((l) => (
                  <li key={l.href}>
                    {l.external ? (
                      <a
                        href={l.href}
                        {...(l.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                        className="block py-2 leading-snug text-foreground hover:text-confident sm:py-1"
                      >
                        {l.label}
                      </a>
                    ) : (
                      <Link
                        href={l.href}
                        lang={l.lang && l.lang !== locale ? l.lang : undefined}
                        hrefLang={l.lang && l.lang !== locale ? l.lang : undefined}
                        className="block py-2 leading-snug text-foreground hover:text-confident sm:py-1"
                      >
                        {l.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <p className="mt-8 text-sm font-medium text-foreground">{t('trust', { days: REFUND_DAYS })}</p>

        <div className="mt-6 space-y-2 border-t border-border pt-6 text-xs leading-relaxed text-muted">
          <p>{t('disclaimer')}</p>
          <p>
            {t('source')}{' '}
            <a
              href="https://www.uscis.gov/citizenship/find-study-materials-and-resources/study-for-the-test"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-foreground"
            >
              uscis.gov
            </a>
            .
          </p>
          <p>{t('founder')}</p>
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <p>
              {t('copyright', { year })} {t('builtBy')}{' '}
              <a
                href="https://vampcreatives.com"
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2 hover:text-foreground"
              >
                Vamp Creatives
              </a>
              .
            </p>
            <p className="flex items-center gap-2">
              <span>{t('language')}:</span>
              {/* A plain link: a prefetched ?lang= URL would set the language cookie without a click. */}
              <a
                href={switchHref}
                lang={other}
                hrefLang={other}
                className="inline-flex min-h-11 items-center rounded-lg border border-border px-3 text-sm font-medium text-foreground hover:border-confident/50"
              >
                {t('switchTo')}
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
