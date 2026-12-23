import type { Metadata } from 'next'
import Link from 'next/link'
import { SITE_URL } from '@/lib/structured-data'
import { CONTACT_EMAIL, REFUND_DAYS } from '@/lib/contact'
import { SiteFooter } from '@/components/site-footer'

const UPDATED = 'December 15, 2026'

export const metadata: Metadata = {
  title: 'Terms of Service | Civics Study',
  description: `The rules for using Civics Study, including our ${REFUND_DAYS}-day refund policy.`,
  alternates: { canonical: '/terms' },
  openGraph: { title: 'Terms of Service', url: `${SITE_URL}/terms` },
}

export default function TermsPage() {
  return (
    <>
    <main className="mx-auto max-w-2xl px-5 py-12">
      <Link href="/" className="text-xs uppercase tracking-[0.18em] text-muted hover:text-foreground">
        ← Civics Study
      </Link>
      <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight sm:text-4xl">Terms of Service</h1>
      <p className="mt-3 text-sm text-muted">Last updated {UPDATED}</p>

      <div className="mt-8 rounded-2xl border border-border bg-card p-5 leading-relaxed">
        <p className="font-semibold">The short version</p>
        <ul className="mt-2 list-disc space-y-1.5 pl-5">
          <li>Civics Study is a study tool. We are not USCIS, and we can’t promise you’ll pass.</li>
          <li>Studying is free. The full unlock is a one-time payment, with no subscription.</li>
          <li>Not happy? Email us within {REFUND_DAYS} days of paying for a full refund. No questions asked.</li>
        </ul>
      </div>

      <Section title="Who we are">
        <p>
          Civics Study (civicsstudy.com) is owned and run by Michael Downey, founder of Vamp Creatives. “We” means
          Michael Downey, running Civics Study. By using the site, you agree to these terms and our{' '}
          <Link href="/privacy" className="underline">Privacy Policy</Link>.
        </p>
      </Section>

      <Section title="What Civics Study is, and isn’t">
        <p>
          Civics Study helps you practice for the civics test at the US naturalization interview. We are not
          affiliated with USCIS or any government agency. We don’t give legal advice, and using Civics Study does not
          guarantee that you will pass your test or be approved for citizenship.
        </p>
        <p>
          We work to keep the questions and answers accurate and up to date, including answers that depend on where
          you live, such as your senators and governor. Officials and rules can change, so check{' '}
          <a href="https://www.uscis.gov/citizenship" className="underline" target="_blank" rel="noopener noreferrer">
            uscis.gov
          </a>{' '}
          before your interview. If you find a mistake, please tell us.
        </p>
      </Section>

      <Section title="Your account">
        <p>
          You need an account to save your progress across devices. Keep access to your email account safe, because we
          use it to sign you in. You can ask us to delete your account at any time.
        </p>
      </Section>

      <Section title="Payment">
        <p>
          Studying all 128 questions is free. Full access, which includes unlimited mock tests, is a one-time payment.
          The price is shown before you pay, and it may include sales tax. There is no subscription and no automatic
          charge later. Prices can change and may differ between visitors when we test prices, but you are only ever
          charged the price shown to you at checkout. Stripe processes payments.
        </p>
        <p>
          Full access lasts for as long as we offer Civics Study. If we ever shut it down, we’ll tell paying users by
          email at least 30 days ahead.
        </p>
      </Section>

      <Section title="Refunds" id="refunds">
        <p>
          If you’re not happy, email <Email /> within {REFUND_DAYS} days of paying, from the email address on your
          account, and we’ll refund you in full. You don’t need to give a reason. Refunds go back to your original
          payment method and usually appear within 5 to 10 business days. After a refund, your account goes back to the
          free version.
        </p>
        <p>
          If you were charged twice or charged by mistake, tell us at any time and we’ll fix it. Please contact us
          before disputing a charge with your bank. It’s faster for you.
        </p>
      </Section>

      <Section title="Fair use">
        <p>
          Please use Civics Study for your own study, or to help people you are teaching. Don’t copy the site, resell
          access, break its security, or use bots to overload it. We may close accounts that do.
        </p>
      </Section>

      <Section title="Content">
        <p>
          The official civics questions and answers come from USCIS and are public. Our explanations, design, guides and
          software belong to us.
        </p>
      </Section>

      <Section title="Limits of our responsibility">
        <p>
          We provide Civics Study as it is, and we can’t promise it will always be available or free of errors. As far
          as the law allows, we are not responsible for indirect losses, and our total responsibility to you is limited
          to the amount you paid us. Some places don’t allow these limits, so they may not apply to you.
        </p>
      </Section>

      <Section title="Governing law">
        <p>
          These terms are governed by the laws of the State of Florida. Nothing here takes away rights you have under
          the consumer protection laws of the place where you live.
        </p>
      </Section>

      <Section title="Changes">
        <p>
          We may update these terms. We’ll change the date at the top, and tell you by email or in the app if a change
          is important. Changes never take away a refund you were already entitled to.
        </p>
      </Section>

      <Section title="Contact">
        <p>
          Questions about these terms? Email <Email />.
        </p>
      </Section>
    </main>
    <SiteFooter locale="en" />
    </>
  )
}

function Section({ title, id, children }: { title: string; id?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="mt-9 scroll-mt-6 space-y-3 leading-relaxed">
      <h2 className="font-display text-xl font-semibold tracking-tight">{title}</h2>
      {children}
    </section>
  )
}

function Email() {
  return (
    <a href={`mailto:${CONTACT_EMAIL}`} className="underline">
      {CONTACT_EMAIL}
    </a>
  )
}
