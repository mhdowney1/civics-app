'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { PracticeHeader, RoundSummary, SpeedToggle } from '@/components/english/practice-shell'
import { READING_GLOSSES, ROUND_SIZE, type EnglishSentence } from '@/lib/english-test'
import { markDone, pickRound, saveRound, useEnglishProgress } from '@/lib/english-progress'
import { RecentRounds } from '@/components/english/recent-rounds'
import type { EnglishRound } from '@/lib/server-english'
import { speak, stopSpeech } from '@/lib/speech'
import { getAudioSpeed } from '@/lib/audio-speed'
import { haptic } from '@/lib/haptics'
import { track } from '@/lib/analytics'

// Reading test practice: read a sentence out loud, then mark yourself.
export function ReadingPractice({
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
  const progress = useEnglishProgress({ reading: saved })
  const [results, setResults] = useState<{ id: string; ok: boolean }[]>([])
  const [round, setRound] = useState<EnglishSentence[] | null>(null)
  const [step, setStep] = useState(0)
  const [correct, setCorrect] = useState(0)
  const [finished, setFinished] = useState(false)

  // Picked in the browser, where this device's progress is known.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRound(pickRound('reading', paid, progress.reading))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paid])
  useEffect(() => () => stopSpeech(), [])

  function answer(clear: boolean) {
    const sentence = round?.[step]
    if (!sentence) return
    haptic(clear ? 'success' : 'warning')
    if (clear) markDone('reading', sentence.id)
    const roundResults = [...results, { id: sentence.id, ok: clear }]
    setResults(roundResults)
    const score = correct + (clear ? 1 : 0)
    setCorrect(score)
    if (step + 1 >= ROUND_SIZE) {
      track('english_round_completed', { test: 'reading', correct: score, total: ROUND_SIZE })
      setFinished(true)
      // Saved, then the page reloads its recent rounds.
      void saveRound('reading', roundResults).then(() => router.refresh())
    } else {
      setStep(step + 1)
    }
  }

  function again() {
    setRound(pickRound('reading', paid, progress.reading))
    setStep(0)
    setCorrect(0)
    setResults([])
    setFinished(false)
  }

  const sentence = round?.[step]
  return (
    <div className="mx-auto max-w-2xl px-5 py-8 sm:py-10">
      <PracticeHeader test="reading" step={finished ? null : step} />
      {finished ? (
        <RoundSummary test="reading" correct={correct} paid={paid} onAgain={again} />
      ) : sentence ? (
        <ReadingCard key={`${sentence.id}-${step}`} sentence={sentence} onAnswer={answer} />
      ) : (
        <div className="mt-8 h-64 animate-skeleton rounded-3xl bg-card" />
      )}
      <RecentRounds rounds={recent} />
      <p className="mt-8 text-xs text-muted">{t('readingFootnote')}</p>
    </div>
  )
}

function ReadingCard({ sentence, onAnswer }: { sentence: EnglishSentence; onAnswer: (clear: boolean) => void }) {
  const t = useTranslations('english')
  // Starts at the speed chosen in Settings; the switch changes it here only.
  const [slow, setSlow] = useState(() => getAudioSpeed() === 'slow')
  const [picked, setPicked] = useState<{ word: string; gloss?: string } | null>(null)
  // The last word keeps its question mark on screen but not in the audio.
  const tokens = sentence.text.split(' ')

  function tapWord(token: string) {
    const word = token.replace(/[?.,]$/, '')
    setPicked({ word, gloss: READING_GLOSSES[word.toLowerCase()] })
    void speak(word, { slow })
  }

  return (
    <section className="mt-6 rounded-3xl border border-border bg-card p-5 sm:p-6 animate-card-in">
      <p className="text-sm text-muted">{t('readingIntro')}</p>
      <p className="mt-6 flex flex-wrap gap-x-2 gap-y-2 font-display text-3xl font-semibold leading-snug sm:text-4xl">
        {tokens.map((token, i) => {
          const hasGloss = Boolean(READING_GLOSSES[token.replace(/[?.,]$/, '').toLowerCase()])
          return (
            <button
              key={i}
              type="button"
              data-haptic="none"
              onClick={() => tapWord(token)}
              className={`rounded-md px-0.5 text-left transition hover:bg-background ${
                hasGloss ? 'underline decoration-muted decoration-dotted decoration-2 underline-offset-[6px]' : ''
              }`}
            >
              {token}
            </button>
          )
        })}
      </p>
      <p className="mt-3 min-h-5 text-sm text-muted">
        {picked ? (
          <>
            <span className="font-semibold text-foreground">{picked.word}</span>
            {picked.gloss && <span lang="es"> · {picked.gloss}</span>}
          </>
        ) : (
          t('tapWord')
        )}
      </p>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => void speak(sentence.text, { slow })}
          className="rounded-2xl border border-border px-4 py-2 text-sm font-semibold transition hover:border-foreground/40"
        >
          {t('hearSentence')}
        </button>
        <SpeedToggle slow={slow} onChange={setSlow} />
      </div>

      <p className="mt-6 text-sm font-semibold">{t('howDidItGo')}</p>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <button
          type="button"
          data-haptic="none"
          onClick={() => onAnswer(false)}
          className="rounded-2xl bg-needs-practice/10 px-4 py-4 font-display text-lg font-semibold text-needs-practice ring-1 ring-needs-practice/30 transition hover:bg-needs-practice/15"
        >
          {t('stumbled')}
        </button>
        <button
          type="button"
          data-haptic="none"
          onClick={() => onAnswer(true)}
          className="rounded-2xl bg-confident/10 px-4 py-4 font-display text-lg font-semibold text-confident ring-1 ring-confident/30 transition hover:bg-confident/15"
        >
          {t('readClearly')}
        </button>
      </div>
    </section>
  )
}
