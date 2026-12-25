'use client'
import { useState } from 'react'
import { Question } from '@/components/question'
import { ButtonLink, Choice, Notice, PageTitle, Panel } from '@/components/ui'
import { examName } from '@/lib/exams'
import { gradeFor, isCredit, percent } from '@/lib/grading'
import { useStored } from '@/lib/store'
import { subjectName } from '@/lib/subjects'
import { MODE_LABEL } from '@/lib/types'

export function ResultView({ id }: { id: string }) {
  const review = useStored('reviews').find((r) => r.result.id === id)
  const saved = useStored('results').find((r) => r.id === id)
  const [filter, setFilter] = useState<'all' | 'wrong' | 'blank'>('all')
  const result = review?.result ?? saved
  if (!result) return <><PageTitle title="Result not found">It may have been taken on another device.</PageTitle><ButtonLink href="/progress">See all my results</ButtonLink></>

  const pct = percent(result.score, result.total)
  const g = gradeFor(pct)
  const items = (review?.items ?? []).map((item, i) => ({ item, number: i + 1 }))
  const wrong = items.filter(({ item }) => item.picked !== null && item.picked !== item.correct)
  const blank = items.filter(({ item }) => item.picked === null)
  const shown = filter === 'all' ? items : filter === 'wrong' ? wrong : blank
  const topics = Object.entries(result.topics).map(([name, t]) => ({ name, ...t, pct: percent(t.score, t.total) })).sort((a, b) => a.pct - b.pct)

  return (
    <>
      <PageTitle title={subjectName(result.subject)}>{examName(result.exam)} · {result.topic ?? MODE_LABEL[result.mode]}</PageTitle>
      <Panel className="flex flex-wrap items-center gap-x-6 gap-y-2 p-5 sm:p-6">
        <p className={`font-display text-7xl font-bold ${isCredit(pct) ? 'text-good' : 'text-bad'}`}>{g.grade}</p>
        <div><p className="text-xl font-semibold">{result.score} of {result.total} correct ({pct}%)</p><p className="text-ink-soft">{g.remark}. An estimate from objective questions only.</p></div>
      </Panel>
      {result.late && <div className="mt-4"><Notice>This paper was submitted after its time ran out.</Notice></div>}
      {topics.length > 1 && (
        <Panel className="mt-6 p-5 sm:p-6">
          <h2 className="font-display text-lg font-bold">Topics, weakest first</h2>
          <ul className="mt-3 divide-y divide-line">
            {topics.slice(0, 6).map((t) => <li key={t.name} className="flex items-center gap-3 py-2.5"><span className="min-w-0 flex-1">{t.name}</span><span className="tabular-nums text-ink-soft">{t.score}/{t.total}</span></li>)}
          </ul>
        </Panel>
      )}
      <h2 className="mb-3 mt-8 font-display text-xl font-bold">Corrections</h2>
      {!review ? <Notice>The questions for this paper are no longer on this device, only your score.</Notice> : <>
        <div role="group" aria-label="Show" className="mb-4 flex flex-wrap gap-2">
          <Choice on={filter === 'all'} onClick={() => setFilter('all')}>All {items.length}</Choice>
          <Choice on={filter === 'wrong'} onClick={() => setFilter('wrong')}>Wrong {wrong.length}</Choice>
          <Choice on={filter === 'blank'} onClick={() => setFilter('blank')}>Not answered {blank.length}</Choice>
        </div>
        <div className="space-y-4">
          {shown.length === 0 && <p className="text-ink-soft">None here.</p>}
          {shown.map(({ item, number }) => <Panel key={item.id} className="p-4 sm:p-6"><p className="mb-2 text-sm text-ink-soft">{item.topic}{item.picked === null && ' · Not answered'}</p><Question q={item} number={number} picked={item.picked} correct={item.correct} explanation={item.explanation} /></Panel>)}
        </div>
      </>}
    </>
  )
}
