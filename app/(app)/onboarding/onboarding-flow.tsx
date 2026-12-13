'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { LangSegment } from '@/components/lang-segment'
import { track } from '@/lib/analytics'
import { MOCK_MODES } from '@/lib/mock-modes'
import { lookupOfficials, saveLocation, type OfficialsResponse } from '@/lib/location-answers'

type Step = 1 | 2 | 3
type Lookup =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'found'; zip: string; officials: OfficialsResponse }
  | { status: 'not_found' }
  | { status: 'failed' }

function todayIso(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function daysUntil(date: string): number {
  const target = new Date(`${date}T12:00:00`)
  const now = new Date()
  now.setHours(12, 0, 0, 0)
  return Math.round((target.getTime() - now.getTime()) / 86_400_000)
}

async function saveSettings(body: Record<string, unknown>) {
  await fetch('/api/settings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }).catch(() => {})
}

export function OnboardingFlow({
  initialZip,
  zipSource,
  initialDate,
  initialRule6520,
}: {
  initialZip: string
  zipSource: 'account' | 'location' | 'none'
  initialDate: string | null
  initialRule6520: boolean
}) {
  const t = useTranslations('onboarding')
  const router = useRouter()
  const [step, setStep] = useState<Step>(1)
  const [saving, setSaving] = useState(false)

  const [zip, setZip] = useState(initialZip)
  const [lookup, setLookup] = useState<Lookup>(() =>
    /^\d{5}$/.test(initialZip) ? { status: 'loading' } : { status: 'idle' },
  )
  const [representative, setRepresentative] = useState<string | null>(null)

  const [date, setDate] = useState<string>(initialDate ?? '')
  const [rule6520, setRule6520] = useState(initialRule6520)

  const applyLookup = useCallback(async (value: string) => {
    const result = await lookupOfficials(value)
    if (result.ok) {
      setLookup({ status: 'found', zip: value, officials: result.officials })
      setRepresentative(result.officials.representative || null)
    } else {
      setLookup({ status: result.reason })
    }
  }, [])

  // Look up the prefilled ZIP straight away (state starts as 'loading').
  useEffect(() => {
    if (!/^\d{5}$/.test(initialZip)) return
    let cancelled = false
    void lookupOfficials(initialZip).then((result) => {
      if (cancelled) return
      if (result.ok) {
        setLookup({ status: 'found', zip: initialZip, officials: result.officials })
        setRepresentative(result.officials.representative || null)
      } else {
        setLookup({ status: result.reason })
      }
    })
    return () => {
      cancelled = true
    }
  }, [initialZip])

  function onZipChange(value: string) {
    const digits = value.replace(/\D/g, '').slice(0, 5)
    setZip(digits)
    if (digits.length === 5) {
      setLookup({ status: 'loading' })
      void applyLookup(digits)
    } else {
      setLookup({ status: 'idle' })
    }
  }

  const days = date ? daysUntil(date) : null
  const hasDate = days !== null && days > 0
  const mode = rule6520 ? '6520' : 'standard'
  const poolSize = rule6520 ? 20 : 128
  const perDay = hasDate
    ? Math.min(20, Math.max(3, Math.ceil((poolSize * 2) / days)))
    : rule6520
      ? 5
      : 10

  const found = lookup.status === 'found' ? lookup.officials : null
  const multipleDistricts = Boolean(found?.multipleDistricts && (found.representatives?.length ?? 0) > 1)

  async function finishStep1(skipped: boolean) {
    setSaving(true)
    if (!skipped && lookup.status === 'found') {
      await saveLocation(lookup.zip, lookup.officials, representative ?? undefined)
    }
    track('onboarding_step_completed', { step: 'zip', skipped, zip_source: zipSource })
    setSaving(false)
    setStep(2)
  }

  async function finishStep2(skipped: boolean) {
    setSaving(true)
    if (!skipped) await saveSettings({ interviewDate: hasDate ? date : null })
    track('onboarding_step_completed', { step: 'interview_date', skipped, has_date: hasDate })
    setSaving(false)
    setStep(3)
  }

  async function finishStep3(skipped: boolean) {
    setSaving(true)
    await saveSettings(skipped ? { onboarded: true } : { rule6520, onboarded: true })
    track('onboarding_step_completed', { step: 'rule_6520', skipped, rule_6520: rule6520 })
    track('onboarding_completed', { skipped_last_step: skipped, rule_6520: rule6520 })
    router.push(skipped ? '/dashboard' : '/test')
  }

  const dateLabel = useMemo(() => {
    if (!hasDate) return null
    return new Date(`${date}T12:00:00`).toLocaleDateString(undefined, {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    })
  }, [date, hasDate])

  const primary =
    'rounded-2xl bg-primary px-8 py-4 text-base font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-50'
  const choice = (selected: boolean) =>
    `rounded-2xl p-4 text-left transition ${
      selected ? 'border-2 border-primary bg-background' : 'border border-border bg-card hover:border-foreground/40'
    }`

  return (
    <div className="mx-auto max-w-5xl px-5 py-8 sm:py-12">
      <div className="flex items-center gap-4">
        <span className="shrink-0 text-sm font-semibold text-muted">{t('stepOf', { n: step })}</span>
        <div className="grid flex-1 grid-cols-3 gap-1.5" aria-hidden="true">
          {[1, 2, 3].map((n) => (
            <div key={n} className={`h-1.5 rounded-full ${n <= step ? 'bg-primary' : 'bg-border'}`} />
          ))}
        </div>
        <LangSegment />
      </div>

      <div className="mt-8 flex flex-wrap items-start gap-10">
        <section className="min-w-0 max-w-xl flex-[1_1_520px]">
          {step === 1 && (
            <div className="flex flex-col gap-6">
              <div>
                <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">{t('zipTitle')}</h1>
                <p className="mt-3 text-lg text-muted">{t('zipDesc')}</p>
              </div>
              <div className="flex max-w-xs flex-col gap-1.5">
                <label htmlFor="onboarding-zip" className="text-sm font-semibold">
                  {t('zipLabel')}
                </label>
                <input
                  id="onboarding-zip"
                  type="text"
                  inputMode="numeric"
                  autoComplete="postal-code"
                  maxLength={5}
                  value={zip}
                  onChange={(e) => onZipChange(e.target.value)}
                  className="h-14 rounded-xl border border-border bg-white px-4 text-xl font-semibold tracking-wider focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
                {zipSource !== 'none' && zip === initialZip && (
                  <span className="text-sm text-muted">
                    {zipSource === 'account' ? t('zipFromAccount') : t('zipFromLocation')}
                  </span>
                )}
                {lookup.status === 'not_found' && <span className="text-sm text-needs-practice">{t('zipNotFound')}</span>}
                {lookup.status === 'failed' && <span className="text-sm text-needs-practice">{t('zipFailed')}</span>}
              </div>

              {multipleDistricts && found && (
                <fieldset className="flex flex-col gap-2">
                  <legend className="mb-2 text-sm font-semibold">{t('pickDistrict')}</legend>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {found.representatives!.map((rep) => (
                      <button
                        key={rep.district}
                        type="button"
                        aria-pressed={representative === rep.name}
                        onClick={() => setRepresentative(rep.name)}
                        className={choice(representative === rep.name)}
                      >
                        <span className="block font-semibold">{rep.name || t('vacant')}</span>
                        <span className="block text-sm text-muted">{t('districtLabel', { district: rep.district })}</span>
                      </button>
                    ))}
                  </div>
                </fieldset>
              )}

              <div className="lg:hidden">
                <AnswersCard t={t} officials={found} representative={representative} loading={lookup.status === 'loading'} />
              </div>

              <Actions
                t={t}
                primaryLabel={t('looksRight')}
                primaryDisabled={saving || lookup.status !== 'found'}
                onPrimary={() => void finishStep1(false)}
                onSkip={() => void finishStep1(true)}
                primaryClass={primary}
              />
            </div>
          )}

          {step === 2 && (
            <div className="flex flex-col gap-6">
              <div>
                <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">{t('dateTitle')}</h1>
                <p className="mt-3 text-lg text-muted">{t('dateDesc')}</p>
              </div>
              <div className="flex flex-wrap items-end gap-3">
                <div className="flex flex-[1_1_240px] flex-col gap-1.5">
                  <label htmlFor="onboarding-date" className="text-sm font-semibold">
                    {t('dateLabel')}
                  </label>
                  <input
                    id="onboarding-date"
                    type="date"
                    min={todayIso()}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="h-14 rounded-xl border border-border bg-white px-4 text-lg focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>
                <button
                  type="button"
                  aria-pressed={!date}
                  onClick={() => setDate('')}
                  className={`h-14 ${choice(!date)} py-0`}
                >
                  {t('notScheduled')}
                </button>
              </div>

              <div className="rounded-2xl bg-primary p-5 text-primary-foreground">
                <p className="text-xs font-bold uppercase tracking-[0.1em] text-accent">{t('planTitle')}</p>
                {hasDate ? (
                  <>
                    <p className="mt-2 font-display text-3xl font-semibold">{t('daysToGo', { days: days! })}</p>
                    <p className="mt-1 opacity-85">{t('planLine', { n: perDay })}</p>
                  </>
                ) : (
                  <p className="mt-2 opacity-85">{t('noDatePlan', { n: perDay })}</p>
                )}
              </div>

              <Actions
                t={t}
                primaryLabel={t('continue')}
                primaryDisabled={saving}
                onPrimary={() => void finishStep2(false)}
                onSkip={() => void finishStep2(true)}
                onBack={() => setStep(1)}
                primaryClass={primary}
              />
            </div>
          )}

          {step === 3 && (
            <div className="flex flex-col gap-6">
              <div>
                <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">{t('ruleTitle')}</h1>
                <p className="mt-3 text-lg text-muted">{t('ruleDesc')}</p>
              </div>
              <p className="text-lg font-semibold leading-snug">{t('ruleQuestion')}</p>
              <div role="radiogroup" aria-label={t('ruleTitle')} className="grid gap-3 sm:grid-cols-2">
                <button type="button" role="radio" aria-checked={!rule6520} onClick={() => setRule6520(false)} className={choice(!rule6520)}>
                  <span className="block text-lg font-bold">{t('ruleNo')}</span>
                  <span className="mt-1 block text-sm leading-relaxed text-muted">{t('ruleNoDesc')}</span>
                </button>
                <button type="button" role="radio" aria-checked={rule6520} onClick={() => setRule6520(true)} className={choice(rule6520)}>
                  <span className="block text-lg font-bold">{t('ruleYes')}</span>
                  <span className="mt-1 block text-sm leading-relaxed text-muted">{t('ruleYesDesc')}</span>
                </button>
              </div>
              <p className="text-sm text-muted">{t('ruleHint')}</p>

              <Actions
                t={t}
                primaryLabel={t('start')}
                primaryDisabled={saving}
                onPrimary={() => void finishStep3(false)}
                onSkip={() => void finishStep3(true)}
                onBack={() => setStep(2)}
                primaryClass={primary}
                note={t('startSub', { n: MOCK_MODES[mode].questions })}
              />
            </div>
          )}
        </section>

        {/* Live summary: beside the form on desktop, below it on phones */}
        <aside
          aria-label={t('summaryTitle')}
          className={`min-w-0 max-w-md flex-[1_1_320px] flex-col gap-5 rounded-3xl border border-border bg-card p-6 ${step === 1 ? 'hidden lg:flex' : 'flex'}`}
        >
          <p className="text-xs font-bold uppercase tracking-[0.1em] text-muted">{t('summaryTitle')}</p>
          <SummaryRow label={t('summaryLocation')} value={found ? `ZIP ${lookup.status === 'found' ? lookup.zip : zip} · ${found.state}` : t('summaryNotSet')} />
          <div className="hidden lg:block">
            <AnswersCard t={t} officials={found} representative={representative} loading={lookup.status === 'loading'} />
          </div>
          <SummaryRow label={t('summaryInterview')} value={dateLabel ? `${dateLabel} · ${t('daysToGo', { days: days! })}` : t('summaryNotSet')} />
          <SummaryRow label={t('summaryPlan')} value={t('planLine', { n: perDay })} />
          <SummaryRow label={t('summaryTest')} value={rule6520 ? t('test6520') : t('testStandard')} />
          <p className="text-sm text-muted">{t('officialsNote')}</p>
        </aside>
      </div>
    </div>
  )
}

type T = ReturnType<typeof useTranslations<'onboarding'>>

function Actions({
  t,
  primaryLabel,
  primaryDisabled,
  onPrimary,
  onSkip,
  onBack,
  primaryClass,
  note,
}: {
  t: T
  primaryLabel: string
  primaryDisabled: boolean
  onPrimary: () => void
  onSkip: () => void
  onBack?: () => void
  primaryClass: string
  note?: string
}) {
  return (
    <div className="mt-2 flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={onPrimary} disabled={primaryDisabled} className={primaryClass}>
          {primaryLabel}
        </button>
        {onBack && (
          <button type="button" onClick={onBack} className="px-3 py-4 font-semibold hover:opacity-80">
            {t('back')}
          </button>
        )}
        <button type="button" onClick={onSkip} className="ml-auto px-3 py-4 text-sm font-semibold text-muted hover:text-foreground">
          {t('skip')}
        </button>
      </div>
      {note && <p className="text-sm text-muted">{note}</p>}
    </div>
  )
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-0.5 font-semibold">{value}</p>
    </div>
  )
}

function AnswersCard({
  t,
  officials,
  representative,
  loading,
}: {
  t: T
  officials: OfficialsResponse | null
  representative: string | null
  loading: boolean
}) {
  if (loading) return <p className="text-sm text-muted animate-pulse-soft">{t('lookingUp')}</p>
  if (!officials) return null
  const rows = [
    { q: 'Q23', label: t('qSenators'), value: officials.senators.length ? officials.senators.join(` ${t('and')} `) : t('none') },
    { q: 'Q29', label: t('qRepresentative'), value: representative || officials.representative || t('vacant') },
    { q: 'Q61', label: t('qGovernor'), value: officials.governor || t('none') },
    { q: 'Q62', label: t('qCapital'), value: officials.stateCapital || t('none') },
  ]
  return (
    <div className="flex flex-col gap-3 rounded-2xl bg-background p-4">
      <p className="text-xs font-bold uppercase tracking-[0.1em] text-muted">{t('answersTitle', { state: officials.state })}</p>
      {rows.map((row) => (
        <div key={row.q} className="flex items-baseline gap-3">
          <span className="w-9 shrink-0 text-xs font-bold text-muted">{row.q}</span>
          <span>
            <span className="block text-sm text-muted">{row.label}</span>
            <span className="block font-semibold">{row.value}</span>
          </span>
        </div>
      ))}
    </div>
  )
}
