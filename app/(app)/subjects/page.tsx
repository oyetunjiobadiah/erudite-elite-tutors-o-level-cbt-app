'use client'
import { Check } from 'lucide-react'
import { useState } from 'react'
import { saveSubjects, useAuth } from '@/components/auth'
import { ButtonLink, Notice, PageTitle, Panel } from '@/components/ui'
import { useStored } from '@/lib/store'
import { MAX_SUBJECTS, SUBJECTS } from '@/lib/subjects'

export default function SubjectsPage() {
  const { account } = useAuth()
  const mine = useStored('subjects')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function toggle(slug: string) {
    if (!account) return
    setBusy(true); setError('')
    try { await saveSubjects(account, mine.includes(slug) ? mine.filter((s) => s !== slug) : [...mine, slug]) } catch (e) { setError((e as Error).message) }
    setBusy(false)
  }

  return (
    <>
      <PageTitle title="My subjects">Choose the subjects you registered for, up to {MAX_SUBJECTS}. English and Mathematics are always included.</PageTitle>
      <p className="mb-4 font-semibold" aria-live="polite">{mine.length} of {MAX_SUBJECTS} chosen</p>
      {error && <div className="mb-4"><Notice tone="bad">{error}</Notice></div>}
      <div className="space-y-6">
        {(['Core', 'Science', 'Humanities', 'Business'] as const).map((group) => (
          <section key={group}>
            <h2 className="mb-2 font-display text-lg font-bold">{group}</h2>
            <Panel className="divide-y divide-line overflow-hidden">
              {SUBJECTS.filter((s) => s.group === group).map((s) => {
                const on = mine.includes(s.slug)
                return (
                  <button key={s.slug} type="button" role="checkbox" aria-checked={on} disabled={s.compulsory || busy || (!on && mine.length >= MAX_SUBJECTS)} onClick={() => toggle(s.slug)}
                    className="flex min-h-14 w-full items-center gap-3 px-4 text-left font-semibold hover:bg-page disabled:cursor-not-allowed disabled:hover:bg-white">
                    <span className={`grid size-6 place-items-center rounded border ${on ? 'border-ink bg-ink text-white' : 'border-ink-soft'}`}>{on && <Check size={16} aria-hidden />}</span>
                    {s.name}
                    {s.compulsory && <span className="ml-auto text-sm font-normal text-ink-soft">Compulsory</span>}
                  </button>
                )
              })}
            </Panel>
          </section>
        ))}
      </div>
      <ButtonLink href="/dashboard" className="mt-6 w-full sm:w-auto">See my result slip</ButtonLink>
    </>
  )
}
