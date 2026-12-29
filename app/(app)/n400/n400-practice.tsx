'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { useLanguage } from '@/lib/use-language'
import {
  FREE_N400,
  N400_EDITION,
  N400_FORM_URL,
  N400_QUESTIONS,
  N400_TOPICS,
  type N400Question,
  type N400Topic,
} from '@/lib/n400'
import { markUnderstood, useN400Progress } from '@/lib/n400-progress'
import { speak, stopSpeech } from '@/lib/speech'
import { haptic } from '@/lib/haptics'
import { track } from '@/lib/analytics'

const ROUND = 5

type Mode = 'learn' | 'listen'

// N-400 question practice. Learn shows each yes/no question with what it
// means; Listen plays a question with the text hidden, like at the
// interview, and asks what it is about.
export function N400Practice({ paid }: { paid: boolean }) {
  const t = useTranslations('n400')
  const [lang] = useLanguage()
  const [mode, setMode] = useState<Mode>('learn')
  const open = paid ? N400_QUESTIONS : N400_QUESTIONS.slice(0, FREE_N400)
  const done = useN400Progress()
  const understood = N400_QUESTIONS.filter((q) => done[q.item]).length

  useEffect(() => () => stopSpeech(), [])

  return (
    <div className="mx-auto max-w-2xl px-5 py-8 sm:py-10">
      <Link href="/dashboard" className="text-sm text-muted hover:text-foreground">
        {t('back')}
      </Link>
      <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight">{t('title')}</h1>
      <p className="mt-2 text-muted">{t('intro')}</p>
      <p className="mt-1 text-sm text-muted">{t('progress', { n: understood, total: N400_QUESTIONS.length })}</p>

      <aside className="mt-5 rounded-2xl border border-needs-practice/30 bg-needs-practice/5 p-4 text-sm">
        <p className="font-semibold">{t('noticeTitle')}</p>
        <p className="mt-1 text-muted">{t('noticeBody')}</p>
      </aside>

      <div className="mt-6 flex w-fit items-center rounded-full border border-border bg-background p-0.5 text-sm">
        {(['learn', 'listen'] as const).map((m) => (
          <button
            key={m}
            type="button"
            aria-pressed={mode === m}
            onClick={() => {
              stopSpeech()
              setMode(m)
            }}
            className={`rounded-full px-4 py-1.5 font-semibold transition ${
              mode === m ? 'bg-foreground text-background' : 'text-muted hover:text-foreground'
            }`}
          >
            {m === 'learn' ? t('learn') : t('listen')}
          </button>
        ))}
      </div>

      {mode === 'learn' ? <LearnList open={open} paid={paid} /> : <ListenRound open={open} paid={paid} />}

      <p className="mt-10 text-xs text-muted">
        {t('source', { edition: N400_EDITION })}{' '}
        <a href={N400_FORM_URL} className="underline" target="_blank" rel="noopener noreferrer">
          uscis.gov/n-400
        </a>
        . {t('editionNote')}{' '}
        <Link href={lang === 'es' ? '/es/terminos-n-400' : '/n-400-terms'} className="underline">
          {t('termsLink')}
        </Link>
      </p>
    </div>
  )
}

function Meaning({ q }: { q: N400Question }) {
  const [lang] = useLanguage()
  return (
    <div className="mt-3 space-y-1 text-sm">
      <p>{q.en}</p>
      {lang === 'es' && (
        <p lang="es" className="text-muted">
          {q.es}
        </p>
      )}
    </div>
  )
}

function SpeakButton({ text }: { text: string }) {
  const t = useTranslations('n400')
  return (
    <button
      type="button"
      onClick={() => void speak(text)}
      className="shrink-0 rounded-full border border-border bg-background px-3 py-1 text-xs font-semibold text-muted transition hover:text-foreground"
    >
      {t('hear')}
    </button>
  )
}

function LearnList({ open, paid }: { open: N400Question[]; paid: boolean }) {
  const t = useTranslations('n400')
  const [lang] = useLanguage()
  const openItems = new Set(open.map((q) => q.item))
  const byTopic = useMemo(() => {
    const groups = new Map<N400Topic, N400Question[]>()
    for (const q of N400_QUESTIONS) groups.set(q.topic, [...(groups.get(q.topic) ?? []), q])
    return [...groups.entries()]
  }, [])
  return (
    <div className="mt-6 space-y-8">
      {byTopic.map(([topic, qs]) => (
        <section key={topic}>
          <h2 className="border-b border-border pb-2 font-display text-lg font-semibold">
            {N400_TOPICS[topic][lang === 'es' ? 'es' : 'en']}
          </h2>
          <ul className="mt-3 space-y-3">
            {qs.map((q) =>
              openItems.has(q.item) ? (
                <li key={q.item} className="rounded-2xl border border-border bg-card p-4">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-xs uppercase tracking-wider text-muted">{t('item', { item: q.item })}</p>
                    <SpeakButton text={q.text} />
                  </div>
                  <p lang="en" className="mt-2 font-display text-lg font-semibold leading-snug">
                    {q.text}
                  </p>
                  <Meaning q={q} />
                </li>
              ) : (
                <li key={q.item} className="rounded-2xl border border-dashed border-border p-4 text-sm text-muted">
                  {t('lockedItem', { item: q.item })}
                </li>
              ),
            )}
          </ul>
        </section>
      ))}
      {!paid && <Unlock />}
    </div>
  )
}

function Unlock() {
  const t = useTranslations('n400')
  return (
    <section className="rounded-3xl border border-confident/30 bg-confident/5 p-6">
      <h2 className="font-display text-lg font-semibold">
        {t('unlockTitle', { free: FREE_N400, total: N400_QUESTIONS.length })}
      </h2>
      <p className="mt-1 text-sm text-muted">{t('unlockDesc')}</p>
      <Link
        href="/billing"
        className="mt-4 inline-block rounded-xl bg-confident px-4 py-2 text-sm font-semibold text-background transition hover:opacity-90"
      >
        {t('unlockCta')}
      </Link>
    </section>
  )
}

function pickRound(open: N400Question[]): N400Question[] {
  return [...open].sort(() => Math.random() - 0.5).slice(0, ROUND)
}

// Four topics to choose from: the right one and three others.
function choicesFor(q: N400Question): N400Topic[] {
  const others = (Object.keys(N400_TOPICS) as N400Topic[]).filter((x) => x !== q.topic)
  const picked = others.sort(() => Math.random() - 0.5).slice(0, 3)
  return [...picked, q.topic].sort(() => Math.random() - 0.5)
}

function ListenRound({ open, paid }: { open: N400Question[]; paid: boolean }) {
  const t = useTranslations('n400')
  const [lang] = useLanguage()
  const [round, setRound] = useState<N400Question[] | null>(null)
  const [step, setStep] = useState(0)
  const [score, setScore] = useState(0)
  const [answer, setAnswer] = useState<N400Topic | null>(null)
  const [choices, setChoices] = useState<N400Topic[]>([])
  const [finished, setFinished] = useState(false)

  // Shuffled in the browser so the server and browser renders match.
  useEffect(() => {
    const r = pickRound(open)
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRound(r)
    setChoices(choicesFor(r[0]))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const q = round?.[step]
  if (!round || !q) return <div className="mt-6 h-64 animate-skeleton rounded-3xl bg-card" />

  function choose(topic: N400Topic) {
    if (answer || !q) return
    const right = topic === q.topic
    haptic(right ? 'success' : 'warning')
    setAnswer(topic)
    if (right) {
      setScore((s) => s + 1)
      markUnderstood(q.item)
    }
  }

  function next() {
    stopSpeech()
    if (!round) return
    if (step + 1 >= round.length) {
      track('n400_round_completed', { correct: score, total: round.length })
      setFinished(true)
      return
    }
    setStep(step + 1)
    setAnswer(null)
    setChoices(choicesFor(round[step + 1]))
  }

  function again() {
    const r = pickRound(open)
    setRound(r)
    setStep(0)
    setScore(0)
    setAnswer(null)
    setChoices(choicesFor(r[0]))
    setFinished(false)
  }

  if (finished) {
    return (
      <div className="mt-6 animate-fade-in">
        <section className="rounded-3xl border border-border bg-card p-6 text-center">
          <p className="text-sm uppercase tracking-[0.18em] text-muted">{t('roundDone')}</p>
          <p className="mt-2 font-display text-5xl font-semibold">
            {score}/{round.length}
          </p>
          <p className="mt-3 text-sm text-muted">{t('roundNote')}</p>
          <button
            type="button"
            onClick={again}
            className="mt-6 rounded-2xl bg-foreground px-5 py-3 font-semibold text-background transition hover:opacity-90"
          >
            {t('again')}
          </button>
        </section>
        {!paid && <div className="mt-4"><Unlock /></div>}
      </div>
    )
  }

  const l = lang === 'es' ? 'es' : 'en'
  return (
    <section key={`${q.item}-${step}`} className="mt-6 rounded-3xl border border-border bg-card p-5 sm:p-6 animate-card-in">
      <p className="text-xs uppercase tracking-[0.18em] text-muted">{t('questionOf', { n: step + 1, total: round.length })}</p>
      <p className="mt-2 text-sm text-muted">{t('listenIntro')}</p>
      <button
        type="button"
        onClick={() => void speak(q.text)}
        className="mt-4 rounded-2xl bg-foreground px-5 py-3 font-semibold text-background transition hover:opacity-90"
      >
        {t('playQuestion')}
      </button>

      <p className="mt-6 text-sm font-semibold">{t('whatAbout')}</p>
      <div className="mt-3 grid gap-2">
        {choices.map((topic) => {
          const isRight = answer && topic === q.topic
          const isWrong = answer === topic && topic !== q.topic
          return (
            <button
              key={topic}
              type="button"
              data-haptic="none"
              disabled={Boolean(answer)}
              onClick={() => choose(topic)}
              className={`rounded-2xl border px-4 py-3 text-left font-semibold transition ${
                isRight
                  ? 'border-confident bg-confident/10 text-confident'
                  : isWrong
                    ? 'border-needs-practice bg-needs-practice/10 text-needs-practice'
                    : 'border-border bg-background hover:border-foreground/40'
              } ${answer && !isRight && !isWrong ? 'opacity-50' : ''}`}
            >
              {N400_TOPICS[topic][l]}
            </button>
          )
        })}
      </div>

      {answer && (
        <div className="mt-5 animate-fade-in border-t border-border pt-5">
          <p className="text-xs uppercase tracking-wider text-muted">{t('item', { item: q.item })}</p>
          <p lang="en" className="mt-1 font-display text-lg font-semibold leading-snug">
            {q.text}
          </p>
          <Meaning q={q} />
          <button
            type="button"
            onClick={next}
            className="mt-5 w-full rounded-2xl bg-foreground px-5 py-3 font-semibold text-background transition hover:opacity-90"
          >
            {t('next')}
          </button>
        </div>
      )}
    </section>
  )
}
