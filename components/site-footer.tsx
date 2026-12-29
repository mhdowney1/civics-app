import Link from 'next/link'
import { getLocale, getTranslations } from 'next-intl/server'
import { GUIDES } from '@/lib/guides'
import { CONTACT_EMAIL } from '@/lib/contact'
import { FACEBOOK_URL, INSTAGRAM_URL } from '@/lib/structured-data'


type Locale = 'en' | 'es'
type FooterLink = { href: string; label: string; external?: boolean; lang?: string }

const linkClass = 'block py-2 leading-snug text-foreground hover:text-confident sm:py-0.5'

function FooterAnchor({ link, locale }: { link: FooterLink; locale: Locale }) {
  if (link.external) {
    return (
      <a
        href={link.href}
        {...(link.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        className={linkClass}
      >
        {link.label}
      </a>
    )
  }
  const other = link.lang && link.lang !== locale ? link.lang : undefined
  return (
    <Link href={link.href} lang={other} hrefLang={other} className={linkClass}>
      {link.label}
    </Link>
  )
}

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

  const columns: Array<{ title: string; titleHref?: string; links: FooterLink[] }> = [
    {
      title: t('study'),
      links: [
        locale === 'es'
          ? { href: '/es/preguntas-civicas', label: t('allQuestions') }
          : { href: '/civics-questions', label: t('allQuestions') },
        locale === 'es'
          ? { href: '/civics-questions', label: t('spanishQuestions'), lang: 'en' }
          : { href: '/es/preguntas-civicas', label: t('spanishQuestions'), lang: 'es' },
        { href: locale === 'es' ? '/es/que-examen-civico' : '/which-civics-test', label: t('whichTest') },
        { href: locale === 'es' ? '/es/vocabulario-de-lectura' : '/reading-vocabulary', label: t('readingVocab') },
        { href: locale === 'es' ? '/es/vocabulario-de-escritura' : '/writing-vocabulary', label: t('writingVocab') },
        { href: locale === 'es' ? '/es/terminos-n-400' : '/n-400-terms', label: t('n400Terms') },
        { href: locale === 'es' ? '/sign-up?lang=es' : '/sign-up', label: t('practiceFree') },
      ],
    },
    {
      title: t('guides'),
      titleHref: '/guides',
      links: GUIDES.map((g) => ({
        href: `/guides/${g.slug}`,
        label: g.title,
        lang: 'en',
      })),
    },
    {
      title: t('product'),
      links: [
        { href: '/about', label: t('about') },
        { href: '/#hero-buy', label: t('pricing') },
        { href: `mailto:${CONTACT_EMAIL}`, label: t('contact'), external: true },
        { href: FACEBOOK_URL, label: t('facebook'), external: true },
        { href: INSTAGRAM_URL, label: t('instagram'), external: true },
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
      <div className="mx-auto max-w-5xl px-5 py-8">
        <div className="grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.7fr)_minmax(0,0.8fr)_minmax(0,0.8fr)]">
          {columns.map((col) => (
            <nav key={col.title} aria-label={col.title} className="min-w-0">
              <h2 className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
                {col.titleHref ? (
                  <Link href={col.titleHref} className="hover:text-foreground">
                    {col.title}
                  </Link>
                ) : (
                  col.title
                )}
              </h2>
              <ul className="text-sm">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <FooterAnchor link={l} locale={locale} />
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-6 flex flex-col gap-3 border-t border-border pt-5 text-xs leading-relaxed text-muted sm:flex-row sm:items-end sm:justify-between sm:gap-8">
          <p className="max-w-2xl">
            {t('disclaimer')} {t('source')}{' '}
            <a
              href="https://www.uscis.gov/citizenship/find-study-materials-and-resources/study-for-the-test"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-foreground"
            >
              uscis.gov
            </a>
            . {t('founder')} {t('copyright', { year })} {t('builtBy')}{' '}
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
          {/* A plain link: a prefetched ?lang= URL would set the language cookie without a click. */}
          <a
            href={switchHref}
            lang={other}
            hrefLang={other}
            aria-label={`${t('language')}: ${t('switchTo')}`}
            className="inline-flex min-h-11 shrink-0 items-center self-start rounded-lg border border-border px-3 text-sm font-medium text-foreground hover:border-confident/50 sm:self-auto"
          >
            {t('switchTo')}
          </a>
        </div>
      </div>
    </footer>
  )
}
