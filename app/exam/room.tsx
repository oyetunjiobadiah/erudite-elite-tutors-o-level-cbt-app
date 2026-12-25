'use client'
import { Flag, LayoutGrid } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useAuth } from '@/components/auth'
import { Question } from '@/components/question'
import { Button, ButtonLink, Notice } from '@/components/ui'
import { api } from '@/lib/api'
import { examName } from '@/lib/exams'
import { mergeResults, read, saveReview, useStored, write, type Review } from '@/lib/store'
import { subjectName } from '@/lib/subjects'
import { MODE_LABEL, type Result, type ReviewItem, type Session } from '@/lib/types'

const clock = (s: number) => [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].filter((_, i) => i || s >= 3600).map((n) => String(n).padStart(2, '0')).join(':')
// Always changes the newest saved copy, so a fast tap is never lost.
const change = (edit: (s: Session) => Partial<Session>) => { const s = read('session'); if (s) write('session', { ...s, ...edit(s) }) }

export function ExamRoom() {
  const { ready, account } = useAuth()
  const session = useStored('session')
  const router = useRouter()
  useEffect(() => { if (ready && !account) router.replace('/login') }, [ready, account, router])
  if (!ready || !account) return <p className="p-10 text-center text-ink-soft">Opening your paper…</p>
  return session ? <Writing key={session.id} s={session} /> : <Closed />
}

function Closed() {
  return (
    <main className="mx-auto max-w-md space-y-4 px-4 py-20 text-center">
      <h1 className="font-display text-2xl font-bold">No paper is open</h1>
      <p className="text-ink-soft">Choose a subject from your result slip to begin.</p>
      <ButtonLink href="/dashboard">Go to my result slip</ButtonLink>
    </main>
  )
}

function Writing({ s }: { s: Session }) {
  const router = useRouter()
  const [left, setLeft] = useState<number | null>(null)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const busy = useRef(false)
  const checking = useRef(new Set<string>())
  const dialog = useRef<HTMLDialogElement>(null)
  const palette = useRef<HTMLDialogElement>(null)
  const total = s.questions.length
  const q = s.questions[s.index]
  const done = Object.keys(s.answers).length
  const checked = s.checked[q.id]

  const submit = useCallback(async () => {
    const now = read('session')
    if (busy.current || !now) return
    busy.current = true; setSending(true); setError('')
    try {
      const { result, review } = await api<{ result: Result; review: ReviewItem[] }>('paper/submit', { token: now.token, answers: now.answers })
      saveReview({ result, items: review } satisfies Review)
      mergeResults([result])
      router.replace(`/results/${result.id}`)
      write('session', null)
    } catch (e) {
      setError((e as Error).message)
      busy.current = false; setSending(false)
    }
  }, [router])

  // The clock follows the real time, so switching tabs or refreshing never stops it.
  useEffect(() => {
    if (!s.deadline) return
    const end = s.deadline
    const tick = () => {
      const secs = Math.max(0, Math.ceil((end - Date.now()) / 1000))
      setLeft(secs)
      if (secs === 0) { clearInterval(timer); void submit() }
    }
    const timer = setInterval(tick, 1000)
    const first = setTimeout(tick, 0)
    return () => { clearInterval(timer); clearTimeout(first) }
  }, [s.deadline, submit])

  const timeUp = left === 0
  const go = (index: number) => change((x) => ({ index: Math.min(x.questions.length - 1, Math.max(0, index)) }))
  const step = (by: number) => { const now = read('session'); if (now) go(now.index + by) }
  const flag = () => change((x) => {
    const id = x.questions[x.index].id
    return { marked: x.marked.includes(id) ? x.marked.filter((m) => m !== id) : [...x.marked, id] }
  })

  // Reads the saved paper, not what was last drawn: with fast typing the screen can be one question behind.
  async function pick(option: number) {
    const now = read('session')
    if (!now || busy.current || timeUp) return
    const { id, options } = now.questions[now.index]
    if (now.checked[id] || option >= options.length || checking.current.has(id)) return
    const before = now.answers[id]
    change((x) => ({ answers: { ...x.answers, [id]: option } }))
    if (now.mode !== 'study') return
    checking.current.add(id); setError('')
    try {
      const answer = await api<{ correct: number; explanation: string }>('paper/check', { token: now.token, question: id })
      change((x) => ({ checked: { ...x.checked, [id]: answer } }))
    } catch (e) {
      change((x) => { const answers = { ...x.answers }; if (before === undefined) delete answers[id]; else answers[id] = before; return { answers } })
      setError((e as Error).message)
    }
    checking.current.delete(id)
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || dialog.current?.open || palette.current?.open) return
      const k = e.key.toLowerCase()
      if (k === 'n' || k === 'arrowright') step(1)
      else if (k === 'p' || k === 'arrowleft') step(-1)
      else if (k === 'm') flag()
      else if (k === 's') dialog.current?.showModal()
      else if ('abcde'.includes(k) && k.length === 1) void pick('abcde'.indexOf(k))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const numbers = (
    <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-8 lg:grid-cols-5">
      {s.questions.map((x, i) => {
        const answered = x.id in s.answers, flagged = s.marked.includes(x.id)
        return (
          <button key={x.id} type="button" onClick={() => { go(i); palette.current?.close() }} aria-current={i === s.index ? 'step' : undefined}
            aria-label={`Question ${i + 1}, ${answered ? 'answered' : 'not answered'}${flagged ? ', marked' : ''}`}
            className={`relative min-h-11 rounded-md border text-sm font-semibold tabular-nums ${answered ? 'border-ink bg-ink text-white' : 'border-line bg-white'} ${i === s.index ? 'ring-3 ring-gold' : ''}`}>
            {i + 1}{flagged && <span className="absolute right-1 top-1 size-2.5 rounded-full bg-gold ring-1 ring-ink" />}
          </button>
        )
      })}
    </div>
  )

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-10 flex items-center gap-3 bg-ink px-4 py-2.5 text-white sm:px-6">
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-display text-lg font-bold">{subjectName(s.subject)}</h1>
          <p className="truncate text-sm text-white/80">{examName(s.exam)} · {s.topic ?? MODE_LABEL[s.mode]}</p>
        </div>
        {s.deadline && <p role="timer" className={`rounded-md px-2.5 py-1 font-display text-xl font-bold tabular-nums ${left !== null && left < 300 ? 'bg-bad' : 'bg-white/10'}`}>{left === null ? '--:--' : clock(left)}</p>}
        <Button kind="gold" onClick={() => dialog.current?.showModal()} disabled={sending}>{sending ? 'Marking…' : 'Submit'}</Button>
      </header>
      <div className="mx-auto grid w-full max-w-6xl flex-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[1fr_17rem]">
        <main className="min-w-0 pb-24">
          {error && <div className="mb-4 space-y-3"><Notice tone="bad">{error}</Notice>{timeUp && <Button onClick={submit}>Submit again</Button>}</div>}
          <div className="mb-4 flex items-center justify-between gap-3 text-sm text-ink-soft">
            <p>Question {s.index + 1} of {total}</p>
            <button type="button" aria-pressed={s.marked.includes(q.id)} onClick={flag} className={`inline-flex min-h-11 items-center gap-2 rounded-lg px-3 font-semibold text-ink ${s.marked.includes(q.id) ? 'bg-gold' : 'hover:bg-white'}`}><Flag size={16} aria-hidden />{s.marked.includes(q.id) ? 'Marked' : 'Mark for later'}</button>
          </div>
          <Question q={q} number={s.index + 1} picked={s.answers[q.id] ?? null} correct={checked?.correct} explanation={checked?.explanation} onPick={timeUp ? undefined : pick} />
        </main>
        <aside className="hidden lg:block"><div className="sticky top-24"><p className="mb-3 font-semibold">{done} of {total} answered</p><div className="max-h-[calc(100dvh-11rem)] overflow-y-auto p-1">{numbers}</div></div></aside>
      </div>
      <nav aria-label="Questions" className="fixed inset-x-0 bottom-0 flex gap-2 border-t border-line bg-white px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:justify-center">
        <Button kind="outline" className="flex-1 sm:max-w-48" disabled={s.index === 0} onClick={() => step(-1)}>Previous</Button>
        <Button kind="outline" className="lg:hidden" onClick={() => palette.current?.showModal()} aria-label="Show all questions"><LayoutGrid size={18} aria-hidden />{done}/{total}</Button>
        <Button className="flex-1 sm:max-w-48" disabled={s.index === total - 1} onClick={() => step(1)}>Next</Button>
      </nav>
      <dialog ref={palette} aria-label="All questions" className="m-auto w-[min(28rem,calc(100%-2rem))] rounded-xl p-5 text-ink backdrop:bg-black/60">
        <p className="mb-3 font-semibold">{done} of {total} answered</p>{numbers}
        <Button kind="outline" className="mt-4 w-full" onClick={() => palette.current?.close()}>Close</Button>
      </dialog>
      <dialog ref={dialog} aria-label="Submit paper" className="m-auto w-[min(26rem,calc(100%-2rem))] rounded-xl p-6 text-ink backdrop:bg-black/60">
        <h2 className="font-display text-xl font-bold">Submit this paper?</h2>
        <p className="mt-2 text-ink-soft">{done === total ? 'You answered every question.' : `${total - done} of ${total} questions have no answer.`}{s.marked.length > 0 && ` You marked ${s.marked.length} to come back to.`}</p>
        <div className="mt-5 grid grid-cols-2 gap-2">
          <Button kind="outline" onClick={() => dialog.current?.close()}>Keep writing</Button>
          <Button onClick={() => { dialog.current?.close(); void submit() }}>Submit paper</Button>
        </div>
        <button type="button" className="mt-3 min-h-11 w-full text-sm font-semibold text-bad underline" onClick={() => { if (confirm('Leave and discard this paper? It will not be marked.')) { router.replace('/dashboard'); write('session', null) } }}>Leave without submitting</button>
      </dialog>
    </div>
  )
}
