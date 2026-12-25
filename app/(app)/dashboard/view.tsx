'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useAuth } from '@/components/auth'
import { Button, ButtonLink, Choice, Notice, PageTitle, Panel } from '@/components/ui'
import { EXAMS, examName, paperFormat } from '@/lib/exams'
import { creditCheck, gradeFor, isCredit } from '@/lib/grading'
import { latestPapers } from '@/lib/insights'
import type { Catalog } from '@/lib/server/bank'
import { startPaper } from '@/lib/start'
import { useStored, write } from '@/lib/store'
import { subjectName } from '@/lib/subjects'

export function Dashboard({ catalog }: { catalog: Catalog }) {
  const router = useRouter()
  const { account } = useAuth()
  const subjects = useStored('subjects'), exam = useStored('exam'), session = useStored('session')
  const results = useStored('results').filter((r) => r.exam === exam)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const latest = Object.fromEntries(Object.entries(latestPapers(results)).filter(([s]) => subjects.includes(s)))
  const check = creditCheck(latest)
  const missing = [!check.english && 'English Language', !check.maths && 'Mathematics'].filter(Boolean).join(' and ')

  async function start(subject: string) {
    setBusy(subject); setError('')
    try { if (await startPaper({ exam, subject, mode: 'exam' })) router.push('/exam') } catch (e) { setError((e as Error).message) }
    setBusy('')
  }

  return (
    <>
      <PageTitle title={`${account?.name.split(' ')[0]}'s ${examName(exam)} result slip`}>Your grade in each subject, from the last full paper you sat. Objective questions only, so treat every grade as an estimate.</PageTitle>
      <div className="mb-4 flex gap-2" role="group" aria-label="Exam">
        {EXAMS.map((e) => <Choice key={e.id} on={exam === e.id} onClick={() => write('exam', e.id)}>{e.name}</Choice>)}
      </div>
      {session && (
        <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl bg-gold-pale p-4">
          <p className="flex-1"><strong>{subjectName(session.subject)}</strong> is not finished. {session.deadline ? 'The clock is still running.' : 'Your answers are saved.'}</p>
          <ButtonLink href="/exam">Continue</ButtonLink>
        </div>
      )}
      {error && <div className="mb-4"><Notice tone="bad">{error}</Notice></div>}
      <Panel className="overflow-hidden">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 bg-ink px-4 py-4 text-white sm:px-6">
          <p className="font-display text-xl font-bold">{check.credits} of 5 credits</p>
          <p className="text-white/85">{check.met ? 'You have 5 credits with English and Mathematics.' : missing ? `Still needs a credit in ${missing}.` : `${5 - check.credits} more to reach 5 credits.`}</p>
        </div>
        <ul className="divide-y divide-line">
          {subjects.map((s) => {
            const pct = latest[s], format = paperFormat(exam, s), ready = catalog[s]?.total > 0
            return (
              <li key={s} className="grid grid-cols-[3.5rem_1fr] items-center gap-x-3 gap-y-3 px-4 py-4 sm:grid-cols-[4rem_1fr_auto] sm:px-6">
                <p className={`font-display text-3xl font-bold ${pct === undefined ? 'text-line' : isCredit(pct) ? 'text-good' : 'text-bad'}`}>{pct === undefined ? <span aria-label="No grade yet">–</span> : gradeFor(pct).grade}</p>
                <div className="min-w-0">
                  <h2 className="text-lg font-semibold">{subjectName(s)}</h2>
                  <p className="text-sm text-ink-soft">{!ready ? 'Questions are being written' : pct === undefined ? 'No full paper yet' : `${pct}% in your last paper`}{ready && ` · ${format.questions} questions, ${format.minutes} minutes`}</p>
                </div>
                {ready && <Button className="col-span-2 sm:col-span-1" kind={pct === undefined ? 'primary' : 'outline'} disabled={!!busy} onClick={() => start(s)}>{busy === s ? 'Setting paper…' : pct === undefined ? 'Sit paper' : 'Sit again'}</Button>}
              </li>
            )
          })}
        </ul>
      </Panel>
      <p className="mt-4 text-sm text-ink-soft">Paper lengths are being checked against the current syllabuses and may change. {subjects.length < 5 && <>You need at least 5 subjects for 5 credits. </>}<Link href="/subjects" className="font-semibold text-ink underline">Change my subjects</Link></p>
    </>
  )
}
