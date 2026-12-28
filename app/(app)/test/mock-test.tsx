'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import type { Question } from '@/lib/types'
import { track } from '@/lib/analytics'
import { FeedbackPrompt } from '@/components/feedback-prompt'
import { ShareScore } from '@/components/share-score'
import { SpeakerButton } from '@/components/speaker-button'
import { fireConfetti } from '@/lib/confetti'
import { haptic } from '@/lib/haptics'
import { AnswerButton } from '@/components/answer-button'
import { useLanguage } from '@/lib/use-language'
import { getCategoryName } from '@/lib/category-names'
import { BuyBox, Check } from '@/components/buy-box'
import { LandingPrice } from '@/components/price-text'
import { MOCK_MODES, isMockOver, wrongToFail, type MockMode } from '@/lib/mock-modes'
import { LOCATION_QUESTION_IDS, getPersonalizedAnswers, useStoredLocation } from '@/lib/location-answers'

// The chosen answer shows briefly, then the card slides on.
const ADVANCE_MS = 650
const LEAVE_MS = 450

interface Result {
  question: Question
  correct: boolean
}

type Paywall = { expressEnabled: boolean } | null

export function MockTest({
  questions,
  mode = 'standard',
  zip = null,
  paywall = null,
}: {
  questions: Question[]
  mode?: MockMode
  // The account's ZIP, so location questions show the user's own officials.
  zip?: string | null
  paywall?: Paywall
}) {
  const passThreshold = MOCK_MODES[mode].pass
  const location = useStoredLocation(zip)
  const router = useRouter()
  const t = useTranslations('test')
  const [lang] = useLanguage()
  const [index, setIndex] = useState(0)
  const [results, setResults] = useState<Result[]>([])
  const [finished, setFinished] = useState(false)
  const [answerRevealed, setAnswerRevealed] = useState(false)
  const [exitConfirm, setExitConfirm] = useState(false)
  // The answer just tapped, while the card shows it before moving on.
  const [feedback, setFeedback] = useState<boolean | null>(null)
  const [leaving, setLeaving] = useState(false)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  // A mock interview is only saved at the end, so leaving halfway asks first.
  const rootRef = useRef<HTMLDivElement>(null)
  const [leaveHref, setLeaveHref] = useState<string | null>(null)
  const inProgress = !finished && results.length > 0
  useEffect(() => {
    if (!inProgress) return
    function onClick(e: MouseEvent) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return
      const link = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null
      if (!link || rootRef.current?.contains(link)) return
      const url = new URL(link.href, window.location.href)
      if (url.origin !== window.location.origin || url.pathname === window.location.pathname) return
      e.preventDefault()
      e.stopPropagation()
      setLeaveHref(url.pathname + url.search)
    }
    function onBeforeUnload(e: BeforeUnloadEvent) {
      e.preventDefault()
    }
    document.addEventListener('click', onClick, true)
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => {
      document.removeEventListener('click', onClick, true)
      window.removeEventListener('beforeunload', onBeforeUnload)
    }
  }, [inProgress])

  const total = questions.length
  const current = questions[index]

  useEffect(() => {
    track('mock_test_started', { total })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (finished) return
    function onKey(e: KeyboardEvent) {
      if (e.key === '1' || e.key === 'ArrowLeft') record(false)
      else if (e.key === '2' || e.key === 'ArrowRight') record(true)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, finished, feedback])

  function record(correct: boolean) {
    // One answer per card, even if the button is tapped twice.
    if (!current || feedback !== null) return
    const next = [...results, { question: current, correct }]
    const score = next.filter((r) => r.correct).length
    const missed = next.filter((r) => !r.correct).map((r) => r.question.id)
    const over = isMockOver(mode, score, missed.length) || index + 1 >= total
    const passed = score >= passThreshold
    // Vibrate now: iPhone only allows it during the tap itself.
    haptic(over ? (passed ? 'celebrate' : 'warning') : correct ? 'success' : 'warning')
    setFeedback(correct)
    setResults(next)
    timers.current.push(
      setTimeout(() => setLeaving(true), LEAVE_MS),
      setTimeout(() => {
        setFeedback(null)
        setLeaving(false)
        advance(next, score, missed, over, passed)
      }, ADVANCE_MS),
    )
  }

  function advance(next: Result[], score: number, missed: number[], over: boolean, passed: boolean) {
    if (over) {
      const asked = next.length
      track('mock_test_completed', { total: asked, correct: score, passed, mode })
      fetch('/api/tests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ score, total: asked, mode, missedQuestionIds: missed }),
      })
      setFinished(true)
    } else {
      setIndex(next.length)
      setAnswerRevealed(false)
    }
  }

  if (finished) {
    return (
      <TestSummary
        results={results}
        mode={mode}
        passThreshold={passThreshold}
        paywall={paywall}
        onRetake={() => {
          setIndex(0)
          setResults([])
          setFinished(false)
          router.refresh()
        }}
      />
    )
  }

  if (!current) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-12 text-center text-muted">
        No questions available.
      </div>
    )
  }

  const progressPct = Math.round((index / total) * 100)
  const questionText = lang === 'es' ? (current.questionEs ?? current.question) : current.question

  return (
    <div ref={rootRef} className="mx-auto flex min-h-[calc(100svh-64px-env(safe-area-inset-top))] max-w-2xl flex-col px-5 pt-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:pt-10 sm:pb-[calc(2.5rem+env(safe-area-inset-bottom))]">
      {leaveHref && (
        <LeaveDialog
          answered={results.length}
          onStay={() => setLeaveHref(null)}
          onLeave={() => {
            track('mock_test_abandoned', { answered: results.length, mode })
            router.push(leaveHref)
          }}
        />
      )}
      <header className="mb-4">
        <div className="flex items-center justify-between text-xs uppercase tracking-[0.18em] text-muted">
          <span>{t('progressLabel', { n: index + 1, total })}</span>
          <span>{t('passHint', { threshold: passThreshold })}</span>
        </div>
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-card">
          <div
            className="h-full rounded-full bg-confident transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </header>

      <section
        key={current.id}
        className={`flex flex-1 flex-col rounded-3xl border bg-card p-6 transition-[border-color,box-shadow] duration-200 sm:p-8 ${
          feedback === true
            ? 'border-confident ring-2 ring-confident/30'
            : feedback === false
              ? 'border-needs-practice/60 ring-2 ring-needs-practice/20'
              : 'border-border'
        } ${leaving ? 'animate-card-out' : feedback === false ? 'animate-shake' : 'animate-card-in'}`}
      >
        <div className="flex items-start justify-between gap-3">
          <p className="text-xs uppercase tracking-wider text-muted">
            {getCategoryName(current.category, lang)}
          </p>
          <SpeakerButton text={questionText} lang={lang} />
        </div>
        <h2 className="mt-3 font-display text-2xl font-semibold leading-snug tracking-tight sm:text-3xl">
          {questionText}
        </h2>

        <div className="flex-1 py-6">
          {answerRevealed ? (
            <div className="animate-fade-in">
              <p className="mb-2 text-xs uppercase tracking-wider text-muted">{t('answers')}</p>
              <ul className="space-y-2">
                {((location && LOCATION_QUESTION_IDS.has(current.id) && getPersonalizedAnswers(current.id, location)) ||
                  (lang === 'es' ? (current.answersEs ?? current.answers) : current.answers)
                ).map((a, i) => (
                  <li key={i} className="rounded-xl border border-confident/20 bg-confident/5 px-4 py-3 text-base text-foreground">
                    {a}
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-4">
              <p className="text-sm text-muted">{t('instruction')}</p>
              <button
                onClick={() => setAnswerRevealed(true)}
                className="rounded-xl border border-border px-4 py-2 text-xs text-muted transition hover:border-foreground/40 hover:text-foreground"
              >
                {t('revealAnswer')}
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <AnswerButton
            kind="wrong"
            chosen={feedback === false}
            dimmed={feedback === true}
            onClick={() => record(false)}
            className="sm:py-6"
          >
            {t('wrong')}
          </AnswerButton>
          <AnswerButton
            kind="right"
            chosen={feedback === true}
            dimmed={feedback === false}
            onClick={() => record(true)}
            className="sm:py-6"
          >
            {t('right')}
          </AnswerButton>
        </div>
      </section>

      <footer className="mt-4 flex items-center justify-between text-xs text-muted">
        {exitConfirm ? (
          <span className="flex items-center gap-2">
            <span>{t('exitConfirm')}</span>
            <Link href="/dashboard" className="font-semibold text-needs-practice hover:underline">
              {t('exitYes')}
            </Link>
            <button onClick={() => setExitConfirm(false)} className="hover:text-foreground">
              {t('exitNo')}
            </button>
          </span>
        ) : (
          <button
            onClick={() => { if (index > 0) setExitConfirm(true); else window.location.href = '/dashboard' }}
            className="hover:text-foreground"
          >
            {t('exit')}
          </button>
        )}
        <span className="hidden sm:inline opacity-50">
          {t('keyboardHint')}
        </span>
        <span>
          {t('score', {
            right: results.filter((r) => r.correct).length,
            wrong: results.filter((r) => !r.correct).length,
          })}
        </span>
      </footer>
    </div>
  )
}

function TestSummary({
  results,
  mode,
  passThreshold,
  paywall,
  onRetake,
}: {
  results: Result[]
  mode: MockMode
  passThreshold: number
  paywall: Paywall
  onRetake: () => void
}) {
  const t = useTranslations('test')
  const [lang] = useLanguage()
  const score = results.filter((r) => r.correct).length
  const passed = score >= passThreshold
  const wrong = results.filter((r) => !r.correct)
  const endedEarly = results.length < MOCK_MODES[mode].questions

  useEffect(() => {
    if (paywall) track('paywall_viewed', { placement: 'paywall', passed })
    if (passed) fireConfetti({ particleCount: 120, spread: 90, origin: { y: 0.6 } })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="mx-auto max-w-2xl px-5 py-10">
      <div className="rounded-3xl border border-border bg-card p-8 text-center">
        <p className="text-sm uppercase tracking-[0.18em] text-muted">
          {t('complete')}
        </p>
        <h1 className="mt-3 font-display text-5xl font-semibold tracking-tight">
          {score} / {results.length}
        </h1>
        <p
          className={`mt-3 font-display text-lg font-semibold ${
            passed ? 'text-confident' : 'text-needs-practice'
          }`}
        >
          {passed ? t('pass') : t('fail')}
        </p>
        <p className="mt-1 text-sm text-muted">
          {endedEarly
            ? passed
              ? t('endedPassed', { threshold: passThreshold, n: results.length })
              : t('endedFailed', { wrong: wrongToFail(mode), n: results.length })
            : t('passThreshold', { threshold: passThreshold, total: MOCK_MODES[mode].questions })}
        </p>
      </div>

      {paywall && (
        <section className="mt-6 rounded-3xl border border-border bg-card p-6 shadow-[0_24px_60px_rgba(22,35,63,0.10)] sm:p-8">
          <p className="text-xs font-bold uppercase tracking-[0.1em] text-muted">{t('paywallLabel')}</p>
          <h2 className="mt-2 font-display text-3xl font-semibold leading-tight tracking-tight">
            {t('paywallH2')}
          </h2>
          <ul className="mt-4 space-y-2">
            {[t('paywallFeature1'), t('paywallFeature2'), t('paywallFeature3')].map((f) => (
              <li key={f} className="flex items-center gap-2.5">
                <Check className="text-confident" />
                {f}
              </li>
            ))}
          </ul>
          <p className="mb-4 mt-5 flex items-baseline gap-3">
            <span className="font-display text-4xl font-semibold tracking-tight">
              <LandingPrice />
            </span>
            <span className="text-sm text-muted">{t('paywallPriceSub')}</span>
          </p>
          <BuyBox
            placement="paywall"
            expressEnabled={paywall.expressEnabled}
            tryFree={{ href: '/study', label: t('paywallNotNow') }}
          />
        </section>
      )}

      {wrong.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 font-display text-lg font-semibold">
            {t('reviewThese')}
          </h2>
          <ul className="space-y-3">
            {wrong.map((r) => (
              <li
                key={r.question.id}
                className="rounded-2xl border border-border bg-card p-4"
              >
                <p className="text-xs text-muted">
                  #{r.question.id} · {getCategoryName(r.question.category, lang)}
                </p>
                <p className="mt-1 font-display text-base font-semibold">
                  {lang === 'es' ? (r.question.questionEs ?? r.question.question) : r.question.question}
                </p>
                <ul className="mt-3 space-y-1 text-sm text-muted">
                  {(lang === 'es' ? (r.question.answersEs ?? r.question.answers) : r.question.answers).map((a, i) => (
                    <li
                      key={i}
                      className="rounded-md border border-confident/20 bg-confident/5 px-3 py-2 text-foreground"
                    >
                      {a}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className={`mt-8 grid grid-cols-1 gap-3 ${paywall ? '' : 'sm:grid-cols-2'}`}>
        {!paywall && (
          <button
            onClick={onRetake}
            className="rounded-2xl border border-border bg-card px-5 py-4 font-display font-semibold transition hover:border-confident/40"
          >
            {t('retake')}
          </button>
        )}
        <Link
          href="/dashboard"
          className="rounded-2xl border border-confident/40 bg-confident/10 px-5 py-4 text-center font-display font-semibold text-confident transition hover:bg-confident/15"
        >
          {t('backToDashboard')}
        </Link>
      </div>
      <div className="mt-3">
        <ShareScore score={score} total={results.length} />
      </div>
      <FeedbackPrompt trigger="mock_test" />
    </div>
  )
}

function LeaveDialog({
  answered,
  onStay,
  onLeave,
}: {
  answered: number
  onStay: () => void
  onLeave: () => void
}) {
  const t = useTranslations('test')
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onStay()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onStay])
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/30 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] animate-fade-in sm:items-center"
      onClick={onStay}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="leave-title"
        aria-describedby="leave-desc"
        className="w-full max-w-sm rounded-3xl border border-border bg-background p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="leave-title" className="font-display text-xl font-semibold">
          {t('leaveTitle')}
        </h2>
        <p id="leave-desc" className="mt-2 text-sm text-muted">
          {t('leaveDesc', { n: answered })}
        </p>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onLeave}
            className="rounded-2xl border border-needs-practice/40 px-4 py-3 font-semibold text-needs-practice"
          >
            {t('leaveGo')}
          </button>
          <button
            type="button"
            autoFocus
            onClick={onStay}
            className="rounded-2xl bg-foreground px-4 py-3 font-semibold text-background"
          >
            {t('leaveStay')}
          </button>
        </div>
      </div>
    </div>
  )
}
