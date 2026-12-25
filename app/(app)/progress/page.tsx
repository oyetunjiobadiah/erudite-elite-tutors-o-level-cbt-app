'use client'
import Link from 'next/link'
import { ButtonLink, PageTitle, Panel } from '@/components/ui'
import { examName } from '@/lib/exams'
import { gradeFor, isCredit, percent } from '@/lib/grading'
import { topicScores } from '@/lib/insights'
import { useStored } from '@/lib/store'
import { subjectName } from '@/lib/subjects'
import { MODE_LABEL } from '@/lib/types'

export default function ProgressPage() {
  const results = useStored('results')
  const weak = topicScores(results).filter((t) => t.pct < 60).slice(0, 8)
  if (!results.length) return <><PageTitle title="Progress">Your weak topics and past papers appear here after your first paper.</PageTitle><ButtonLink href="/dashboard">Sit a paper</ButtonLink></>
  return (
    <>
      <PageTitle title="Progress">What to work on next, and every paper you have taken.</PageTitle>
      <h2 className="mb-2 font-display text-lg font-bold">Topics to work on</h2>
      {weak.length === 0 ? <p className="text-ink-soft">No weak topics found yet. A topic is judged once you have had at least 3 questions on it.</p> : (
        <Panel className="divide-y divide-line">
          {weak.map((t) => (
            <div key={`${t.subject}|${t.topic}`} className="flex flex-wrap items-center gap-3 px-4 py-3 sm:px-5">
              <div className="min-w-0 flex-1 basis-48"><p className="font-semibold">{t.topic}</p><p className="text-sm text-ink-soft">{subjectName(t.subject)} · {t.score} of {t.total} correct</p></div>
              <ButtonLink kind="outline" href={`/practice?subject=${t.subject}&topic=${encodeURIComponent(t.topic)}`}>Practise</ButtonLink>
            </div>
          ))}
        </Panel>
      )}
      <h2 className="mb-2 mt-8 font-display text-lg font-bold">Past papers</h2>
      <Panel className="divide-y divide-line overflow-hidden">
        {results.map((r) => {
          const pct = percent(r.score, r.total)
          return (
            <Link key={r.id} href={`/results/${r.id}`} className="flex items-center gap-4 px-4 py-3 hover:bg-page sm:px-5">
              <span className={`w-10 font-display text-2xl font-bold ${isCredit(pct) ? 'text-good' : 'text-bad'}`}>{gradeFor(pct).grade}</span>
              <span className="min-w-0 flex-1"><span className="block font-semibold">{subjectName(r.subject)}</span><span className="block text-sm text-ink-soft">{examName(r.exam)} · {r.topic ?? MODE_LABEL[r.mode]} · {new Date(r.finishedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span></span>
              <span className="tabular-nums">{r.score}/{r.total}</span>
            </Link>
          )
        })}
      </Panel>
    </>
  )
}
