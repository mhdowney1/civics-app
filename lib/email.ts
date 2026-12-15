import { Resend } from 'resend'
import { CONTACT_EMAIL, REFUND_DAYS } from '@/lib/contact'

const FROM = 'Civics Study <hello@mail.civicsstudy.com>'
// The sending subdomain can't receive mail, so replies go here instead
// (Cloudflare Email Routing forwards it).
const REPLY_TO = CONTACT_EMAIL
const BASE_URL = 'https://civicsstudy.com'

function getResend() {
  if (!process.env.RESEND_API_KEY) return null
  return new Resend(process.env.RESEND_API_KEY)
}

// Returns whether the email was accepted for sending. Never throws.
export async function sendEmail(
  to: string,
  subject: string,
  html: string,
  options: { replyTo?: string; headers?: Record<string, string> } = {},
): Promise<boolean> {
  const resend = getResend()
  if (!resend) {
    console.warn('[email] RESEND_API_KEY not set; skipping email to', to)
    return false
  }
  try {
    // The Resend SDK returns API errors (bad key, unverified domain, rate limit)
    // instead of throwing them, so they have to be checked explicitly.
    const { error } = await resend.emails.send({
      from: FROM,
      to,
      subject,
      html,
      replyTo: REPLY_TO,
      ...options,
    })
    if (error) {
      console.error('[email] Resend rejected send to', to, error)
      return false
    }
    return true
  } catch (err) {
    console.error('[email] Failed to send to', to, err)
    return false
  }
}

// Union & Parchment palette, matching app/globals.css. Email clients need the
// colors inline, so they are repeated here.
const C = {
  parchment: '#F3EDE1',
  card: '#FBF8F2',
  border: '#DDD3BF',
  ink: '#16233F',
  muted: '#4B5468',
  red: '#B23B3B',
}
// Webfonts don't load in most email clients: Georgia stands in for Newsreader.
const SERIF = "Newsreader,Georgia,'Times New Roman',serif"
const SANS = "'Public Sans',-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif"

// Names and messages are typed by users, so never put them in HTML as they are.
function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

// Email-only sign-ups have no name, so the heading has to work without one.
function withName(heading: string, firstName: string | null): string {
  const name = firstName?.trim()
  return name ? `${heading}, ${escapeHtml(name)}` : heading
}

type ReminderFooter = { unsubscribeUrl: string; postalAddress: string }

// `preview` is the line inboxes show after the subject. Reminder emails must
// pass `footer`, which adds the unsubscribe link and postal address.
function base(preview: string, content: string, footer?: ReminderFooter): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="light" />
  <meta name="supported-color-schemes" content="light" />
  <title>Civics Study</title>
</head>
<body style="margin:0;padding:0;background:${C.parchment};font-family:${SANS};">
  <div style="display:none;max-height:0;overflow:hidden;">${preview}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.parchment};">
    <tr><td align="center" style="padding:32px 16px;">
      <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;">
        <tr>
          <td style="padding:0 4px 20px;">
            <table role="presentation" cellpadding="0" cellspacing="0">
              <tr>
                <td style="padding-right:12px;vertical-align:middle;">
                  <a href="${BASE_URL}"><img src="${BASE_URL}/icons/icon-192.png" width="40" height="40" alt="" style="display:block;border:0;border-radius:9px;" /></a>
                </td>
                <td style="vertical-align:middle;">
                  <a href="${BASE_URL}" style="font-family:${SERIF};font-size:22px;font-weight:600;letter-spacing:-0.01em;color:${C.ink};text-decoration:none;">Civics Study<span style="color:${C.red};">.</span></a>
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td style="background:${C.card};border:1px solid ${C.border};border-radius:20px;padding:32px 28px;">
            ${content}
          </td>
        </tr>
        <tr>
          <td style="padding:20px 4px 0;font-size:13px;line-height:1.6;color:${C.muted};">
            Practice for the oral civics test at <a href="${BASE_URL}" style="color:${C.muted};">civicsstudy.com</a>.<br/>
            Not affiliated with USCIS or the US government.${
              footer
                ? `<br/><br/>You're getting this study reminder because you have a Civics Study account.
            <a href="${escapeHtml(footer.unsubscribeUrl)}" style="color:${C.muted};">Unsubscribe from reminders</a><br/>
            ${escapeHtml(footer.postalAddress)}`
                : ''
            }
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`
}

function h1(text: string): string {
  return `<h1 style="margin:0 0 16px;font-family:${SERIF};font-size:30px;font-weight:600;line-height:1.15;letter-spacing:-0.01em;color:${C.ink};">${text}</h1>`
}

function p(text: string): string {
  return `<p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:${C.ink};">${text}</p>`
}

// Smaller closing note.
function note(text: string): string {
  return `<p style="margin:0;font-size:14px;line-height:1.6;color:${C.muted};">${text}</p>`
}

function list(items: string[]): string {
  return `<ul style="margin:0 0 16px;padding-left:20px;font-size:16px;line-height:1.6;color:${C.ink};">
    ${items.map((item) => `<li style="margin:0 0 8px;">${item}</li>`).join('\n    ')}
  </ul>`
}

function panel(content: string): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 8px;">
    <tr><td style="background:${C.parchment};border-radius:14px;padding:20px 24px 12px;">${content}</td></tr>
  </table>`
}

function btn(text: string, url: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:24px 0;">
    <tr>
      <td style="background:${C.ink};border-radius:14px;">
        <a href="${url}" style="display:inline-block;padding:15px 28px;font-size:16px;font-weight:600;color:${C.card};text-decoration:none;">${text}</a>
      </td>
    </tr>
  </table>`
}

function homeScreenTip(): string {
  return note(
    'Tip: on your phone, open civicsstudy.com and add it to your Home Screen. On iPhone, tap Share, then “Add to Home Screen”. It opens like an app.',
  )
}

export function welcomeEmail(firstName: string | null): string {
  return base(
    'Start with all 128 questions. It takes about 20 to 30 minutes.',
    `
    ${h1(withName('Welcome', firstName))}
    ${p("You're all set to start studying for the US citizenship civics test.")}
    ${p('The best way to start: go through all 128 questions once and mark each one as “Confident” or “Needs practice”. It takes about 20 to 30 minutes and shows you clearly where you stand.')}
    ${btn('Start studying', `${BASE_URL}/dashboard`)}
    ${note('<strong>Tip:</strong> The test is oral. An officer asks you questions and you answer out loud, so practice out loud too.')}
    <div style="height:12px;"></div>
    ${homeScreenTip()}
  `,
  )
}

export function nudgeEmail(firstName: string | null, footer: ReminderFooter): string {
  return base(
    'Your first mock test is free.',
    `
    ${h1(withName('Quick check-in', firstName))}
    ${p('Have you tried the mock test yet? It works like the real interview: up to 20 questions, and 12 correct to pass.')}
    ${p('Your first one is free. Try it and see where you stand before the real thing.')}
    ${btn('Take the mock test', `${BASE_URL}/test`)}
    ${note("Already studied? Great, keep going. The more you practice, the more confident you'll feel in your interview.")}
  `,
    footer,
  )
}

export function reEngagementEmail(firstName: string | null, footer: ReminderFooter): string {
  return base(
    'Five minutes today keeps the answers fresh.',
    `
    ${h1(withName('Your prep is waiting', firstName))}
    ${p("It's been a few days since you last studied. Even 5 minutes today keeps the questions fresh in your mind.")}
    ${p('In the interview you need to remember the answers calmly, out loud. A little practice each day makes that much easier.')}
    ${btn('Continue studying', `${BASE_URL}/dashboard`)}
    ${note('Your progress is saved, so you can pick up where you left off.')}
  `,
    footer,
  )
}

export function studyTipEmail(firstName: string | null, footer: ReminderFooter, paid: boolean): string {
  return base(
    'Four things to know before your interview.',
    `
    ${h1(withName('Tips to help you pass', firstName))}
    ${p('Here are the most important things to know before your interview:')}
    ${list([
      '<strong>The officer asks up to 20 questions.</strong> You need 12 correct to pass.',
      '<strong>The test stops early.</strong> Once you have 12 correct, you pass right there.',
      '<strong>Many questions have more than one right answer.</strong> You only need to give what the question asks for.',
      "<strong>Take your time.</strong> It's okay to pause before you answer.",
    ])}
    ${btn('Take a mock test', `${BASE_URL}/test`)}
    ${note(
      paid
        ? 'You have unlimited mock tests, so take as many as you like.'
        : 'Unlimited mock tests are available for a one-time unlock. No subscription, no recurring charges.',
    )}
  `,
    footer,
  )
}

export function contactFormEmail(userEmail: string, message: string): string {
  return base(
    `From ${escapeHtml(userEmail)}`,
    `
    ${h1('New message from a user')}
    ${p(`From: <strong>${escapeHtml(userEmail)}</strong>`)}
    ${panel(`<p style="margin:0 0 8px;font-size:16px;line-height:1.6;color:${C.ink};white-space:pre-wrap;">${escapeHtml(message)}</p>`)}
    ${note('Reply to this email to answer them directly.')}
  `,
  )
}

export function paymentReceiptEmail(firstName: string | null): string {
  return base(
    'Your payment is confirmed. Take as many mock tests as you need.',
    `
    ${h1(withName("You're unlocked", firstName))}
    ${p('Your one-time payment is confirmed. Take as many mock tests as you need until you feel ready.')}
    ${panel(`
      <p style="margin:0 0 12px;font-size:14px;font-weight:600;color:${C.muted};">What's included</p>
      ${list([
        'Unlimited mock tests',
        'Detailed progress tracking',
        'All 128 official USCIS questions',
        'Works offline, with no subscription',
      ])}
    `)}
    ${btn('Go to your dashboard', `${BASE_URL}/dashboard`)}
    ${homeScreenTip()}
    <div style="height:12px;"></div>
    ${note(`Changed your mind? Reply to this email within ${REFUND_DAYS} days for a full refund.<br/>Good luck with your interview. You've got this.`)}
  `,
  )
}
