'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { PracticeHeader, RoundSummary, SpeedToggle } from '@/components/english/practice-shell'
import { ROUND_SIZE, type EnglishSentence } from '@/lib/english-test'
import { markDone, pickRound, saveRound, useEnglishProgress } from '@/lib/english-progress'
import { RecentRounds } from '@/components/english/recent-rounds'
import type { EnglishRound } from '@/lib/server-english'
import { checkWriting, SERIOUS, type IssueKind, type WritingResult } from '@/lib/writing-check'
import { speak, stopSpeech } from '@/lib/speech'
import { getAudioSpeed } from '@/lib/audio-speed'
import { haptic } from '@/lib/haptics'
import { track } from '@/lib/analytics'

// Writing test practice: hear a sentence, type it, see what to fix.
export function WritingPractice({
  paid,
  recent,
  saved,
}: {
  paid: boolean
  recent: EnglishRound[]
  saved: string[]
}) {
  const t = useTranslations('english')
  const router = useRouter()
  const progress = useEnglishProgress({ writing: saved })
  const [results, setResults] = useState<{ id: string; ok: boolean }[]>([])
  const [round, setRound] = useState<EnglishSentence[] | null>(null)
  const [step, setStep] = useState(0)
  const [correct, setCorrect] = useState(0)
  const [finished, setFinished] = useState(false)

  // Picked in the browser, where this device's progress is known.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRound(pickRound('writing', paid, progress.writing))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paid])
  useEffect(() => () => stopSpeech(), [])

  function next(wasCorrect: boolean) {
    const sentenceId = round?.[step]?.id
    if (!sentenceId) return
    const roundResults = [...results, { id: sentenceId, ok: wasCorrect }]
    setResults(roundResults)
    const score = correct + (wasCorrect ? 1 : 0)
    setCorrect(score)
    if (step + 1 >= ROUND_SIZE) {
      track('english_round_completed', { test: 'writing', correct: score, total: ROUND_SIZE })
      setFinished(true)
      // Saved, then the page reloads its recent rounds.
      void saveRound('writing', roundResults).then(() => router.refresh())
    } else {
      setStep(step + 1)
    }
  }

  function again() {
    setRound(pickRound('writing', paid, progress.writing))
    setStep(0)
    setCorrect(0)
    setResults([])
    setFinished(false)
  }

  const sentence = round?.[step]
  return (
    <div className="mx-auto max-w-2xl px-5 py-8 sm:py-10">
      <PracticeHeader test="writing" step={finished ? null : step} />
      {finished ? (
        <RoundSummary test="writing" correct={correct} paid={paid} onAgain={again} />
      ) : sentence ? (
        <WritingCard key={`${sentence.id}-${step}`} sentence={sentence} onNext={next} />
      ) : (
        <div className="mt-8 h-64 animate-skeleton rounded-3xl bg-card" />
      )}
      <RecentRounds rounds={recent} />
      <p className="mt-8 text-xs text-muted">{t('writingFootnote')}</p>
    </div>
  )
}

function WritingCard({ sentence, onNext }: { sentence: EnglishSentence; onNext: (correct: boolean) => void }) {
  const t = useTranslations('english')
  // Starts at the speed chosen in Settings; the switch changes it here only.
  const [slow, setSlow] = useState(() => getAudioSpeed() === 'slow')
  const [plays, setPlays] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [text, setText] = useState('')
  const [result, setResult] = useState<WritingResult | null>(null)
  const [firstTry, setFirstTry] = useState<boolean | null>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  async function play() {
    setPlaying(true)
    setPlays((n) => n + 1)
    await speak(sentence.text, { slow })
    setPlaying(false)
    inputRef.current?.focus()
  }

  function check() {
    if (!text.trim()) return
    const r = checkWriting(text, sentence.text)
    const ok = r.verdict !== 'fail'
    haptic(ok ? 'success' : 'warning')
    setResult(r)
    // The first try counts for the round, like at the interview.
    if (firstTry === null) setFirstTry(ok)
    if (ok) markDone('writing', sentence.id)
  }

  function tryAgain() {
    setResult(null)
    setText('')
    inputRef.current?.focus()
  }

  return (
    <section className="mt-6 rounded-3xl border border-border bg-card p-5 sm:p-6 animate-card-in">
      <p className="text-sm text-muted">{t('writingIntro')}</p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => void play()}
          className={`flex items-center gap-2 rounded-2xl bg-foreground px-5 py-3 font-semibold text-background transition hover:opacity-90 ${
            playing ? 'animate-pulse-soft' : ''
          }`}
        >
          <SpeakerIcon />
          {plays === 0 ? t('play') : t('playAgain')}
        </button>
        <SpeedToggle slow={slow} onChange={setSlow} />
        {plays > 0 && <span className="text-xs text-muted">{t('played', { n: plays })}</span>}
      </div>

      {result ? (
        <ResultView result={result} sentence={sentence.text} />
      ) : (
        <form
          className="mt-5"
          onSubmit={(e) => {
            e.preventDefault()
            check()
          }}
        >
          <label htmlFor="writing-answer" className="text-sm font-semibold">
            {t('yourSentence')}
          </label>
          <textarea
            id="writing-answer"
            ref={inputRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                check()
              }
            }}
            rows={2}
            spellCheck={false}
            autoCorrect="off"
            autoCapitalize="off"
            autoComplete="off"
            className="mt-2 w-full resize-none rounded-2xl border border-border bg-background px-4 py-3 text-lg focus:outline-none focus:ring-2 focus:ring-confident/30"
          />
          <p className="mt-1 text-xs text-muted">{t('paperHint')}</p>
          <button
            type="submit"
            disabled={!text.trim() || plays === 0}
            className="mt-4 w-full rounded-2xl border border-confident/40 bg-confident/10 px-5 py-3 font-semibold text-confident transition hover:bg-confident/15 disabled:opacity-40"
          >
            {t('check')}
          </button>
        </form>
      )}

      {result && (
        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={tryAgain}
            className="rounded-2xl border border-border px-5 py-3 font-semibold transition hover:border-foreground/40"
          >
            {t('tryAgain')}
          </button>
          <button
            type="button"
            onClick={() => onNext(firstTry ?? false)}
            className="rounded-2xl bg-foreground px-5 py-3 font-semibold text-background transition hover:opacity-90"
          >
            {t('nextSentence')}
          </button>
        </div>
      )}
    </section>
  )
}

// A word without the punctuation after it, but D.C. keeps its periods.
function bare(word: string | null): string {
  const w = word ?? ''
  if (/[A-Z]\.[A-Z]\.,?$/.test(w)) return w.replace(/,$/, '')
  return w.replace(/[,?!.]+$/u, '')
}

function ResultView({ result, sentence }: { result: WritingResult; sentence: string }) {
  const t = useTranslations('english')
  const verdictStyle =
    result.verdict === 'fail' ? 'bg-needs-practice/10 text-needs-practice' : 'bg-confident/10 text-confident'
  return (
    <div className="mt-5 animate-fade-in">
      <p className={`inline-block rounded-full px-3 py-1 text-sm font-semibold ${verdictStyle}`}>
        {result.verdict === 'perfect' ? t('perfect') : result.verdict === 'pass' ? t('meaningClear') : t('notYet')}
      </p>
      <p className="mt-3 text-xs uppercase tracking-wider text-muted">{t('whatYouWrote')}</p>
      <p className="mt-1 flex flex-wrap gap-x-1.5 gap-y-1 text-lg">
        {result.words.map((w, i) =>
          w.written === null ? (
            <span key={i} className="text-needs-practice" title={bare(w.expected)}>
              ‸
            </span>
          ) : (
            <span
              key={i}
              className={
                !w.issue
                  ? ''
                  : SERIOUS.has(w.issue)
                    ? 'text-needs-practice underline decoration-2 underline-offset-4'
                    : 'underline decoration-amber-500 decoration-dotted decoration-2 underline-offset-4'
              }
            >
              {w.written}
            </span>
          ),
        )}
      </p>
      <p className="mt-3 text-xs uppercase tracking-wider text-muted">{t('sentenceWas')}</p>
      <p className="mt-1 text-lg font-semibold">{sentence}</p>

      {result.issues.length > 0 && (
        <ul className="mt-4 space-y-2">
          {result.issues.map((issue, i) => (
            <li key={i} className="flex items-start gap-2 text-sm">
              <span
                className={`mt-0.5 shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                  SERIOUS.has(issue.kind) ? 'bg-needs-practice/10 text-needs-practice' : 'bg-amber-500/10 text-amber-700'
                }`}
              >
                {SERIOUS.has(issue.kind) ? t('issueSerious') : t('issueSmall')}
              </span>
              <span>{issueText(t, issue.kind, bare(issue.written), bare(issue.expected))}</span>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-4 text-sm text-muted">
        {result.verdict === 'fail' ? t('failNote') : result.verdict === 'pass' ? t('passNote') : t('perfectNote')}
      </p>
    </div>
  )
}

function issueText(
  t: ReturnType<typeof useTranslations<'english'>>,
  kind: IssueKind,
  written: string,
  expected: string,
): string {
  switch (kind) {
    case 'capital':
      return t('issueCapital', { expected })
    case 'spelling':
      return t('issueSpelling', { written, expected })
    case 'shortWord':
      return t('issueShortWord', { expected })
    case 'extra':
      return t('issueExtra', { written })
    case 'punctuation':
      return written ? t('issuePunctuationWord', { written, expected }) : t('issueEndMark', { expected })
    case 'missing':
      return t('issueMissing', { expected })
    case 'wrong':
      return t('issueWrong', { written, expected })
    case 'abbreviation':
      return t('issueAbbreviation', { written, expected })
  }
}

function SpeakerIcon() {
  return (
    <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 5 6 9H2v6h4l5 4z" />
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
    </svg>
  )
}
