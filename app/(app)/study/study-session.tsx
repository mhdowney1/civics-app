'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { useTranslations } from 'next-intl'
import type { Question, Status } from '@/lib/types'
import { saveProgress } from '@/lib/progress-client'
import { track } from '@/lib/analytics'
import { FeedbackPrompt } from '@/components/feedback-prompt'
import { SpeakerButton } from '@/components/speaker-button'
import { getStoredLocation, clearStoredLocation, type LocationData } from '@/lib/location'
import { LOCATION_QUESTION_IDS, getPersonalizedAnswers, lookupOfficials, saveLocation } from '@/lib/location-answers'
import { fireConfetti } from '@/lib/confetti'
import { haptic } from '@/lib/haptics'
import { useLanguage } from '@/lib/use-language'
import { getCategoryName } from '@/lib/category-names'
import { saveSession, loadSession, clearSession, type SavedSession } from '@/lib/session-state'
import { GuestSignupPrompt } from '@/components/guest-signup-prompt'
import { InstallBanner } from '@/components/install-prompt'
import { AnswerButton } from '@/components/answer-button'

// Answered questions before a signed-out visitor is asked to create an account.
const GUEST_PROMPT_AFTER = 5

interface Props {
  initialQuestions: Question[]
  mode: string
  category?: string
  isSignedIn?: boolean
  /** Offline study mode: exit and finish return to the offline menu
   * instead of server pages, and prompts that need the network are hidden. */
  onExit?: () => void
}

interface SessionResult {
  questionId: number
  status: Status
}

// The chosen answer flashes, then the card slides away and the next one
// slides in.
const ADVANCE_MS = 800
const LEAVE_MS = 600
const MILESTONES = [0.25, 0.5, 0.75]

export function StudySession({ initialQuestions, mode, category, isSignedIn = true, onExit }: Props) {
  const t = useTranslations('study')
  const [lang] = useLanguage()
  const modeLabel = mode === 'starred'
    ? t('modeStarred')
    : mode === 'weak'
      ? t('modeWeak')
      : mode === 'unseen'
        ? t('modeUnseen')
        : mode === 'mix'
          ? t('modeMix')
          : category
        ? getCategoryName(category, lang)
        : t('modeAll')

  // Build ordered questions: resume from saved session if available, else use server-shuffled order
  const [questions] = useState<Question[]>(() => {
    const saved = loadSession(mode, category)
    if (saved && saved.index > 0) {
      const byId = new Map(initialQuestions.map((q) => [q.id, q]))
      const reordered = saved.questionIds.map((id) => byId.get(id)).filter(Boolean) as Question[]
      if (reordered.length === initialQuestions.length) return reordered
    }
    return initialQuestions
  })

  const [savedSession] = useState<SavedSession | null>(() => {
    const s = loadSession(mode, category)
    return s && s.index > 0 ? s : null
  })

  const [resumePrompt, setResumePrompt] = useState<boolean>(() => {
    const s = loadSession(mode, category)
    return Boolean(s && s.index > 0)
  })

  const [index, setIndex] = useState(() => {
    // Don't restore index yet — wait for resume prompt response
    return 0
  })
  const [revealed, setRevealed] = useState(false)
  // The answer just tapped, while the card shows it before moving on.
  const [feedback, setFeedback] = useState<Status | null>(null)
  const [leaving, setLeaving] = useState(false)
  const leaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [results, setResults] = useState<SessionResult[]>([])
  const [finished, setFinished] = useState(false)
  const [bannerDismissed, setBannerDismissed] = useState(false)
  const [exitConfirm, setExitConfirm] = useState(false)
  const exitHref = isSignedIn ? '/civics' : '/'
  const [showAllAnswers, setShowAllAnswers] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false
    return localStorage.getItem('civics:show-all-answers') === 'true'
  })
  const advanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const firedMilestones = useRef<Set<number>>(new Set())

  const toggleShowAllAnswers = useCallback(() => {
    setShowAllAnswers((prev) => {
      const next = !prev
      localStorage.setItem('civics:show-all-answers', String(next))
      return next
    })
  }, [])

  const [location, setLocation] = useState<LocationData | null>(() => getStoredLocation())
  const handleLocationSaved = useCallback((data: LocationData) => setLocation(data), [])
  const handleClearLocation = useCallback(() => {
    clearStoredLocation()
    setLocation(null)
  }, [])

  useEffect(() => {
    track('study_session_started', {
      mode,
      count: questions.length,
    })
    return () => {
      if (advanceTimer.current) clearTimeout(advanceTimer.current)
      if (leaveTimer.current) clearTimeout(leaveTimer.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const current = questions[index]
  const total = questions.length
  const progressPct = useMemo(
    () => Math.round(((index + (revealed ? 0.5 : 0)) / total) * 100),
    [index, revealed, total],
  )

  const handleAnswer = useCallback(
    (status: Status) => {
      // One answer per card, even if the button is tapped twice.
      if (!current || feedback) return
      const nextFraction = (index + 1) / total
      const celebrates = index + 1 >= total || MILESTONES.some(
        (m) => nextFraction >= m && !firedMilestones.current.has(m),
      )
      // Vibrate on the tap itself, not after the card moves on.
      haptic(celebrates ? 'celebrate' : status === 'confident' ? 'success' : 'warning')
      setFeedback(status)
      if (leaveTimer.current) clearTimeout(leaveTimer.current)
      leaveTimer.current = setTimeout(() => setLeaving(true), LEAVE_MS)
      void saveProgress(current.id, status)
      track('question_answered', {
        question_id: current.id,
        status,
        category: current.category,
      })
      setResults((r) => [...r, { questionId: current.id, status }])
      if (advanceTimer.current) clearTimeout(advanceTimer.current)
      advanceTimer.current = setTimeout(() => {
        const nextIndex = index + 1
        const completedFraction = nextIndex / total
        setFeedback(null)
        setLeaving(false)
        for (const threshold of MILESTONES) {
          if (completedFraction >= threshold && !firedMilestones.current.has(threshold)) {
            firedMilestones.current.add(threshold)
            fireConfetti({ particleCount: 60, spread: 70, origin: { y: 0.7 } })
          }
        }
        if (nextIndex >= total) {
          clearSession(mode, category)
          const correct = [...results, { questionId: current.id, status }].filter(
            (r) => r.status === 'confident',
          ).length
          track('study_session_completed', {
            mode,
            total,
            correct,
            needs_practice: total - correct,
          })
          setFinished(true)
        } else {
          saveSession(mode, category, questions.map((q) => q.id), nextIndex)
          setIndex((i) => i + 1)
          setRevealed(false)
        }
      }, ADVANCE_MS)
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [current, index, total, feedback],
  )

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (finished) return
      if ((e.target as HTMLElement).tagName === 'INPUT') return
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault()
        if (!revealed) setRevealed(true)
      } else if (revealed) {
        if (e.key === '1' || e.key === 'ArrowLeft') {
          handleAnswer('needs_practice')
        } else if (e.key === '2' || e.key === 'ArrowRight') {
          handleAnswer('confident')
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [revealed, finished, handleAnswer])

  if (resumePrompt && savedSession) {
    return (
      <div className="mx-auto flex min-h-[calc(100svh-64px-env(safe-area-inset-top))] max-w-xl flex-col items-center justify-center px-5 text-center">
        <p className="text-sm uppercase tracking-[0.18em] text-muted">{t('resumeLabel')}</p>
        <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight">
          {t('resumeTitle', { n: savedSession.index + 1, total: questions.length })}
        </h1>
        <p className="mt-3 text-muted">{t('resumeDesc')}</p>
        <div className="mt-8 grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            onClick={() => {
              clearSession(mode, category)
              setResumePrompt(false)
            }}
            className="rounded-2xl border border-border bg-card px-5 py-4 font-display font-semibold transition hover:border-confident/40"
          >
            {t('resumeStartOver')}
          </button>
          <button
            onClick={() => {
              setIndex(savedSession.index)
              setResumePrompt(false)
            }}
            className="rounded-2xl border border-confident/40 bg-confident/10 px-5 py-4 font-display font-semibold text-confident transition hover:bg-confident/15"
          >
            {t('resumeContinue')}
          </button>
        </div>
      </div>
    )
  }

  if (finished) {
    const correct = results.filter((r) => r.status === 'confident').length
    return <SessionSummary correct={correct} total={results.length} isSignedIn={isSignedIn} mode={mode} onExit={onExit} />
  }

  if (!current) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-12 text-center text-muted">
        {t('noQuestions')}
      </div>
    )
  }

  const questionText = lang === 'es' ? (current.questionEs ?? current.question) : current.question

  return (
    <div className="mx-auto flex min-h-[calc(100svh-64px-env(safe-area-inset-top))] max-w-2xl flex-col px-5 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:pt-10 sm:pb-[calc(2.5rem+env(safe-area-inset-bottom))]">
      {/* Ask signed-out visitors to save their progress once they've answered a few questions. */}
      {!onExit && !isSignedIn && !bannerDismissed && results.length >= GUEST_PROMPT_AFTER && (
        <div className="mb-4">
          <GuestSignupPrompt onDismiss={() => setBannerDismissed(true)} />
        </div>
      )}
      <header className="mb-4">
        <div className="flex items-center justify-between text-xs uppercase tracking-[0.18em] text-muted">
          <span>{t('questionOf', { n: index + 1, total })}</span>
          <span className="truncate pl-3 text-right">{modeLabel}</span>
        </div>
        <div className="mt-1 flex items-center justify-between text-xs text-muted">
          <p className="truncate">{getCategoryName(current.category, lang)}</p>
          {mode === 'category' && (
            <span className="shrink-0 pl-3 text-confident">
              {results.filter((r) => r.status === 'confident').length} {t('masteredThis')}
            </span>
          )}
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
        className={`flex flex-1 flex-col rounded-3xl border bg-card p-4 transition-[border-color,box-shadow] duration-200 sm:p-8 ${
          feedback === 'confident'
            ? 'border-confident ring-2 ring-confident/30'
            : feedback === 'needs_practice'
              ? 'border-needs-practice/60 ring-2 ring-needs-practice/20'
              : 'border-border'
        } ${leaving ? 'animate-card-out' : feedback === 'needs_practice' ? 'animate-shake' : 'animate-card-in'}`}
      >
        <div className="flex items-start justify-between gap-3">
          {current.starred ? (
            <span
              title="65/20 starred"
              className="rounded-full border border-needs-practice/30 px-2 py-0.5 text-[10px] uppercase tracking-wider text-needs-practice"
            >
              ★ 65/20
            </span>
          ) : (
            <span />
          )}
          <SpeakerButton text={questionText} lang={lang} />
        </div>
        <h2 className="mt-4 font-display text-2xl font-semibold leading-snug tracking-tight sm:text-3xl">
          {questionText}
        </h2>

        <div className="mt-3 flex-1">
          {!revealed ? (
            <div className="flex h-full min-h-[60px] items-center justify-center text-sm text-muted animate-pulse-soft">
              {t('thinkPrompt')}
            </div>
          ) : (
            <AnswerPanel
              question={current}
              showAll={showAllAnswers}
              onToggleShowAll={toggleShowAllAnswers}
              location={location}
              onLocationSaved={handleLocationSaved}
              onClearLocation={handleClearLocation}
              lang={lang}
            />
          )}
        </div>

        {!revealed ? (
          <button
            onClick={() => setRevealed(true)}
            className="mt-4 w-full rounded-2xl border border-border bg-background px-6 py-3 font-display text-base font-semibold transition hover:border-foreground/40"
          >
            {t('showAnswer')}
          </button>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <AnswerButton
              kind="wrong"
              chosen={feedback === 'needs_practice'}
              dimmed={feedback === 'confident'}
              onClick={() => handleAnswer('needs_practice')}
            >
              {t('needsPractice')}
            </AnswerButton>
            <AnswerButton
              kind="right"
              chosen={feedback === 'confident'}
              dimmed={feedback === 'needs_practice'}
              onClick={() => handleAnswer('confident')}
            >
              {t('gotIt')}
            </AnswerButton>
          </div>
        )}
      </section>

      <footer className="mt-4 flex items-center justify-between text-xs text-muted">
        {exitConfirm ? (
          <span className="flex items-center gap-2">
            <span>{t('exitConfirm')}</span>
            {onExit ? (
              <button onClick={onExit} className="font-semibold text-needs-practice hover:underline">
                {t('exitYes')}
              </button>
            ) : (
              <Link href={exitHref} className="font-semibold text-needs-practice hover:underline">
                {t('exitYes')}
              </Link>
            )}
            <button onClick={() => setExitConfirm(false)} className="hover:text-foreground">
              {t('exitNo')}
            </button>
          </span>
        ) : (
          <button
            onClick={() => {
              if (index > 0) setExitConfirm(true)
              else if (onExit) onExit()
              else window.location.href = exitHref
            }}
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
            confident: results.filter((r) => r.status === 'confident').length,
            practice: results.filter((r) => r.status === 'needs_practice').length,
          })}
        </span>
      </footer>
    </div>
  )
}

function AnswerPanel({
  question,
  showAll,
  onToggleShowAll,
  location,
  onLocationSaved,
  onClearLocation,
  lang,
}: {
  question: Question
  showAll: boolean
  onToggleShowAll: () => void
  location: LocationData | null
  onLocationSaved: (data: LocationData) => void
  onClearLocation: () => void
  lang: 'en' | 'es'
}) {
  const t = useTranslations('study')
  const isLocationQuestion = question.variable && LOCATION_QUESTION_IDS.has(question.id)
  const personalizedAnswers = isLocationQuestion && location
    ? getPersonalizedAnswers(question.id, location)
    : null

  const sourceAnswers = lang === 'es' ? (question.answersEs ?? question.answers) : question.answers
  const multiple = sourceAnswers.length > 1
  const baseAnswers = multiple && !showAll ? [sourceAnswers[0]] : sourceAnswers
  const displayed = personalizedAnswers ?? baseAnswers
  const isPersonalized = personalizedAnswers !== null

  return (
    <div className="animate-fade-in">
      {multiple && showAll && !isPersonalized && (
        <p className="mb-3 text-xs uppercase tracking-wider text-muted">
          {t('anyAnswer')}
        </p>
      )}
      {isPersonalized && question.id === 23 && displayed.length > 1 && (
        <p className="mb-3 text-xs uppercase tracking-wider text-muted">
          {t('eitherSenator')}
        </p>
      )}
      <ul className="space-y-2">
        {displayed.map((a, i) => (
          <li
            key={i}
            className="rounded-xl border border-confident/20 bg-confident/5 px-4 py-3 text-base text-foreground sm:text-lg"
          >
            {a}
          </li>
        ))}
      </ul>
      {isLocationQuestion && !location && (
        <ZipPrompt onSaved={onLocationSaved} />
      )}
      {isLocationQuestion && location && (
        <button
          onClick={onClearLocation}
          className="mt-3 text-xs text-muted hover:text-foreground"
        >
          {t('changeZip')}
        </button>
      )}
      {multiple && !isPersonalized && (
        <button
          onClick={onToggleShowAll}
          className="mt-3 text-xs text-muted hover:text-foreground"
        >
          {showAll
            ? t('showFirstOnly')
            : t('showAll', { n: sourceAnswers.length })}
        </button>
      )}
      {question.variable && !isLocationQuestion && (
        <p className="mt-3 text-xs text-muted">
          {t('variableAnswer')}
        </p>
      )}
    </div>
  )
}

function ZipPrompt({ onSaved }: { onSaved: (data: LocationData) => void }) {
  const t = useTranslations('study')
  const [zip, setZip] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit() {
    if (!/^\d{5}$/.test(zip)) {
      setError(t('zipError'))
      return
    }
    setLoading(true)
    setError('')
    const result = await lookupOfficials(zip)
    if (result.ok) {
      // Also saves the ZIP on the account, so the mock test and other
      // devices get the same answers.
      onSaved(await saveLocation(zip, result.officials))
    } else {
      setError(t('zipLookupError'))
    }
    setLoading(false)
  }

  return (
    <div className="mt-4">
      <p className="mb-2 text-xs text-muted">
        {t('zipPrompt')}
      </p>
      <div className="flex gap-2">
        <input
          type="text"
          inputMode="numeric"
          maxLength={5}
          value={zip}
          onChange={(e) => setZip(e.target.value.replace(/\D/g, ''))}
          placeholder={t('zipPlaceholder')}
          className="flex-1 rounded-xl border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-confident/40"
        />
        <button
          onClick={() => void handleSubmit()}
          disabled={loading || zip.length !== 5}
          className="rounded-xl bg-confident/10 px-4 py-2 text-sm font-semibold text-confident ring-1 ring-confident/30 transition hover:bg-confident/15 disabled:opacity-40"
        >
          {loading ? '…' : t('zipLookup')}
        </button>
      </div>
      {error && <p className="mt-1 text-xs text-needs-practice">{error}</p>}
    </div>
  )
}

function SessionSummary({
  correct,
  total,
  isSignedIn,
  mode,
  onExit,
}: {
  correct: number
  total: number
  isSignedIn: boolean
  mode: string
  onExit?: () => void
}) {
  const t = useTranslations('study')
  const [showSessionFeedback] = useState(() => {
    if (typeof window === 'undefined') return false
    return total >= 10 && total !== 128 && !localStorage.getItem('feedback_session_shown')
  })

  useEffect(() => {
    if (showSessionFeedback) localStorage.setItem('feedback_session_shown', '1')
  }, [showSessionFeedback])

  useEffect(() => {
    if (mode === 'category' && correct === total) {
      fireConfetti({ particleCount: 150, spread: 100, origin: { y: 0.6 } })
    } else if (correct > 0) {
      fireConfetti({ particleCount: 100, spread: 80, origin: { y: 0.6 } })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="mx-auto flex min-h-[calc(100svh-64px-env(safe-area-inset-top))] max-w-xl flex-col items-center justify-center px-5 pt-12 pb-[calc(3rem+env(safe-area-inset-bottom))] text-center">
      <p className="text-sm uppercase tracking-[0.18em] text-muted">{t('sessionComplete')}</p>
      <h1 className="mt-3 font-display text-5xl font-semibold tracking-tight">
        {correct}/{total}
      </h1>
      <p className="mt-3 text-muted">
        {t('sessionSummary', { confident: correct, total })}
      </p>
      {onExit ? (
        <div className="mt-8 w-full">
          <button
            onClick={onExit}
            className="w-full rounded-2xl border border-confident/40 bg-confident/10 px-5 py-4 font-display font-semibold text-confident transition hover:bg-confident/15"
          >
            {t('studyAgain')}
          </button>
        </div>
      ) : (
      <div className="mt-8 grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
        <Link
          href="/study"
          className="rounded-2xl border border-border bg-card px-5 py-4 font-display font-semibold transition hover:border-confident/40"
        >
          {t('studyAgain')}
        </Link>
        <Link
          href="/dashboard"
          className="rounded-2xl border border-confident/40 bg-confident/10 px-5 py-4 font-display font-semibold text-confident transition hover:bg-confident/15"
        >
          {t('backToDashboard')}
        </Link>
      </div>
      )}
      {!onExit && total === 128 && <FeedbackPrompt trigger="all_128" />}
      {!onExit && showSessionFeedback && <FeedbackPrompt trigger="session_end" />}
      {!onExit && !isSignedIn && (
        <div className="mt-6">
          <GuestSignupPrompt />
        </div>
      )}
      {/* The installed app opens on the dashboard, which needs an account. */}
      {!onExit && isSignedIn && (
        <div className="mt-6 w-full">
          <InstallBanner placement="study_complete" />
        </div>
      )}
    </div>
  )
}
