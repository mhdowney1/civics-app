import type { Metadata } from 'next'
import Link from 'next/link'
import { SITE_URL } from '@/lib/structured-data'
import { CONTACT_EMAIL } from '@/lib/contact'
import { SiteFooter } from '@/components/site-footer'

const UPDATED = 'December 15, 2026'

export const metadata: Metadata = {
  title: 'Privacy Policy | Civics Study',
  description: 'What Civics Study collects, why, who it is shared with, and how to have it deleted.',
  alternates: { canonical: '/privacy' },
  openGraph: { title: 'Privacy Policy', url: `${SITE_URL}/privacy` },
}

// Keep this in step with the code. If a new service receives user data, or a
// new kind of data is collected, update this page in the same change.
export default function PrivacyPage() {
  return (
    <>
    <main className="mx-auto max-w-2xl px-5 py-12">
      <Link href="/" className="text-xs uppercase tracking-[0.18em] text-muted hover:text-foreground">
        ← Civics Study
      </Link>
      <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight sm:text-4xl">Privacy Policy</h1>
      <p className="mt-3 text-sm text-muted">Last updated {UPDATED}</p>

      <div className="mt-8 rounded-2xl border border-border bg-card p-5 leading-relaxed">
        <p className="font-semibold">The short version</p>
        <ul className="mt-2 list-disc space-y-1.5 pl-5">
          <li>We are a private study tool. We are not part of USCIS or any government agency, and we don’t send them your information.</li>
          <li>We don’t ask for your A-Number, Social Security number or immigration documents.</li>
          <li>We don’t record your voice. When you answer out loud, only you hear it.</li>
          <li>We don’t sell your information for money.</li>
          <li>If you buy after clicking one of our ads, we tell that ad company about the purchase. You can opt out.</li>
        </ul>
      </div>

      <Section title="Who we are">
        <p>
          See also our <Link href="/terms" className="underline">Terms of Service</Link>. Civics Study (civicsstudy.com) is owned and run by Michael Downey, founder of Vamp Creatives. In this
          policy, “we” means Michael Downey, running Civics Study. Questions? Email <Email />.
        </p>
      </Section>

      <Section title="What we collect">
        <ul className="list-disc space-y-2 pl-5">
          <li><strong>Account details:</strong> your email address. If you sign in with Google, we also get your name and profile picture. If you buy without an account, we create one from the email, name and ZIP code you give at checkout.</li>
          <li><strong>Study information:</strong> the questions you’ve practiced, your mock test results, and your settings.</li>
          <li><strong>Details you choose to add:</strong> your ZIP code (to show your own senators, representative and governor), your interview date, and whether you use the 65/20 rule. You can skip all of these.</li>
          <li><strong>Payment records:</strong> the amount, date and payment reference. Stripe handles your card. We never see or store your full card number.</li>
          <li><strong>How you use the site:</strong> pages you visit, buttons you press, your device and browser, your IP address, and the approximate location it suggests.</li>
          <li><strong>Session recordings:</strong> a replay of how you move through the site, such as scrolling, clicks and the pages you see, so we can find what’s confusing. Anything you type is hidden, and card details are never recorded. Recordings can show what’s on the page, such as your progress. We keep them for 30 days.</li>
          <li><strong>Error reports:</strong> technical details when something breaks.</li>
          <li><strong>Ad clicks:</strong> if you come from one of our ads, the click ID the ad company adds to the link.</li>
          <li><strong>Messages</strong> you send us.</li>
        </ul>
        <p>If you study without an account, your saved progress stays on your device until you sign up.</p>
      </Section>

      <Section title="How we use it">
        <ul className="list-disc space-y-2 pl-5">
          <li>To run the app, save your progress and show answers for where you live.</li>
          <li>To take payment and give you what you bought.</li>
          <li>To send account and payment emails, and occasional study tips and reminders. Every reminder has an unsubscribe link.</li>
          <li>To find and fix problems, and to learn what is useful. This includes testing different versions of a page or price.</li>
          <li>To see which ads lead to purchases.</li>
        </ul>
      </Section>

      <Section title="Who we share it with">
        <p>These companies process information for us so the app can work:</p>
        <ul className="list-disc space-y-2 pl-5">
          <li><strong>Clerk:</strong> accounts and sign-in</li>
          <li><strong>Stripe:</strong> payments</li>
          <li><strong>Vercel</strong> and <strong>Neon:</strong> website hosting and database</li>
          <li><strong>Resend:</strong> sending email</li>
          <li><strong>PostHog:</strong> usage analytics and session recordings, linked to your email address if you have an account</li>
          <li><strong>Sentry:</strong> error reports</li>
          <li><strong>ElevenLabs:</strong> reading text aloud. It gets the text to read, not who you are.</li>
        </ul>
        <p>
          We may also share information if the law requires it, or with a new owner if the business is sold. If that
          happens, this policy still applies to the information we already have.
        </p>
      </Section>

      <Section title="Ads">
        <p>
          We may advertise on Meta (Facebook and Instagram) and Google. If you click one of those ads and later buy,
          we send that company the purchase amount and date, the ad click ID, and your email address in a scrambled
          (hashed) form. Meta also gets a scrambled account ID, your IP address and your browser type. They can match
          this to an account you have with them and use it under their own privacy policies.
        </p>
        <p>
          We don’t send them your study results, ZIP code, interview date or 65/20 setting. If you didn’t come from one
          of their ads, we don’t tell them about your purchase.
        </p>
        <p>
          Some state laws call this “sharing” or “targeted advertising”. To opt out, turn on{' '}
          <a href="https://globalprivacycontrol.org" className="underline" target="_blank" rel="noopener noreferrer">
            Global Privacy Control
          </a>{' '}
          in your browser before you buy. We check for it and don’t send the purchase.
        </p>
      </Section>

      <Section title="Cookies and storage on your device">
        <p>
          We use cookies and browser storage to keep you signed in, remember your language, text size and progress,
          measure how the site is used, and remember an ad click for up to 90 days. You can clear or block them in your
          browser. If you block them all, sign-in won’t work.
        </p>
      </Section>

      <Section title="How long we keep it">
        <p>
          We keep your account and study information until you ask us to delete it. We may keep payment records longer
          when tax or accounting rules require it.
        </p>
      </Section>

      <Section title="Your choices">
        <p>
          Wherever you live, you can ask us for a copy of your information, or ask us to correct or delete it. Email{' '}
          <Email /> from the address on your account. We’ll reply within 45 days, and we won’t treat you differently for
          asking.
        </p>
      </Section>

      <Section title="Security, children and location">
        <p>
          Information is encrypted when it travels between you and us. No service can promise perfect security. Civics
          Study is not meant for children under 13, and we don’t knowingly collect their information. We are based in
          the United States, and information is processed there.
        </p>
      </Section>

      <Section title="Changes">
        <p>
          If we change this policy, we’ll update the date at the top. If the change is important, we’ll tell you by
          email or in the app.
        </p>
      </Section>
    </main>
    <SiteFooter locale="en" />
    </>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-9 space-y-3 leading-relaxed">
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
