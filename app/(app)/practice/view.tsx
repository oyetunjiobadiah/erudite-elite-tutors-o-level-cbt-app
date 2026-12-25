'use client'
import { useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'
import { Button, Choice, Notice, PageTitle, Panel } from '@/components/ui'
import { EXAMS } from '@/lib/exams'
import type { Catalog } from '@/lib/server/bank'
import { startPaper } from '@/lib/start'
import { useStored, write } from '@/lib/store'
import { subjectName } from '@/lib/subjects'

const select = 'mt-2 block min-h-11 w-full rounded-lg border border-line bg-white px-3 text-base'

export function Practice({ catalog }: { catalog: Catalog }) {
  const router = useRouter()
  const params = useSearchParams()   // ?subject=…&topic=… from the Progress page
  const exam = useStored('exam')
  const subjects = useStored('subjects').filter((s) => catalog[s]?.total)
  const [picked, setPicked] = useState(params.get('subject') ?? '')
  const subject = subjects.includes(picked) ? picked : subjects[0]
  const topics = catalog[subject]?.topics ?? []
  const [pickedTopic, setPickedTopic] = useState(params.get('topic') ?? '')
  const topic = topics.find((t) => t.name === pickedTopic)
  const [mode, setMode] = useState<'study' | 'practice'>('study')
  const [count, setCount] = useState(20)
  const [minutes, setMinutes] = useState(20)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function start() {
    setBusy(true); setError('')
    try { if (await startPaper({ exam, subject, mode, topic: topic?.name ?? null, count, minutes: mode === 'practice' && minutes ? minutes : null })) router.push('/exam') } catch (e) { setError((e as Error).message) }
    setBusy(false)
  }

  return (
    <>
      <PageTitle title="Practise">Work on one subject or one topic, at your own pace.</PageTitle>
      <Panel className="space-y-6 p-4 sm:p-6">
        <div role="group" aria-label="Exam" className="flex gap-2">{EXAMS.map((e) => <Choice key={e.id} on={exam === e.id} onClick={() => write('exam', e.id)}>{e.name}</Choice>)}</div>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="font-semibold">Subject<select value={subject} onChange={(e) => { setPicked(e.target.value); setPickedTopic('') }} className={select}>{subjects.map((s) => <option key={s} value={s}>{subjectName(s)}</option>)}</select></label>
          <label className="font-semibold">Topic<select value={topic?.name ?? ''} onChange={(e) => setPickedTopic(e.target.value)} className={select}><option value="">All topics</option>{topics.map((t) => <option key={t.name}>{t.name}</option>)}</select></label>
        </div>
        <fieldset>
          <legend className="font-semibold">When do you want the answers?</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <Choice on={mode === 'study'} onClick={() => setMode('study')}>After each question</Choice>
            <Choice on={mode === 'practice'} onClick={() => setMode('practice')}>At the end</Choice>
          </div>
        </fieldset>
        <fieldset>
          <legend className="font-semibold">Number of questions</legend>
          <div className="mt-2 flex flex-wrap gap-2">{[10, 20, 40, 60].map((n) => <Choice key={n} on={count === n} onClick={() => setCount(n)}>{n}</Choice>)}</div>
        </fieldset>
        {mode === 'practice' && (
          <fieldset>
            <legend className="font-semibold">Time</legend>
            <div className="mt-2 flex flex-wrap gap-2">{[0, 10, 20, 40, 60].map((n) => <Choice key={n} on={minutes === n} onClick={() => setMinutes(n)}>{n ? `${n} min` : 'No limit'}</Choice>)}</div>
          </fieldset>
        )}
        {error && <Notice tone="bad">{error}</Notice>}
        <Button onClick={start} disabled={busy || !subject} className="w-full sm:w-auto">{busy ? 'Setting questions…' : 'Start practice'}</Button>
      </Panel>
    </>
  )
}
