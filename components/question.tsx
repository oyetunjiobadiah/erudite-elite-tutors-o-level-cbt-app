'use client'
import { Check, X } from 'lucide-react'
import dynamic from 'next/dynamic'
import type { PaperQuestion } from '@/lib/types'
import MathText from './MathText'

const Diagram = dynamic(() => import('./Diagram'))   // large, so it loads only when a question has a drawing
export const LETTERS = ['A', 'B', 'C', 'D', 'E']

type Props = { q: PaperQuestion; number: number; picked: number | null; correct?: number; explanation?: string; onPick?: (option: number) => void }

// One question. Give `correct` to show the marking (study mode and corrections).
export function Question({ q, number, picked, correct, explanation, onPick }: Props) {
  const shown = correct !== undefined
  return (
    <article>
      <h2 className="text-lg leading-relaxed sm:text-xl"><span className="mr-2 font-display font-bold">{number}.</span><span className="whitespace-pre-line"><MathText text={q.question} /></span></h2>
      {q.diagram && <div className="scroll-x mt-4"><Diagram data={q.diagram} /></div>}
      <div role="group" aria-label="Options" className="mt-5 space-y-2.5">
        {q.options.map((option, i) => {
          const right = shown && i === correct, wrong = shown && i === picked && i !== correct
          return (
            <button key={i} type="button" aria-pressed={picked === i} disabled={!onPick || shown} onClick={() => onPick?.(i)}
              className={`flex min-h-13 w-full items-center gap-3 rounded-lg border-2 px-3 py-2.5 text-left text-base transition-colors disabled:cursor-default ${right ? 'border-good bg-good-pale' : wrong ? 'border-bad bg-bad-pale' : picked === i ? 'border-ink bg-[#e9eefb]' : `border-line bg-white ${onPick && !shown ? 'hover:border-ink-soft' : ''}`}`}>
              <span className={`grid size-8 shrink-0 place-items-center rounded-full font-bold ${right ? 'bg-good text-white' : wrong ? 'bg-bad text-white' : picked === i ? 'bg-ink text-white' : 'bg-page'}`}>{LETTERS[i]}</span>
              <span className="scroll-x min-w-0 flex-1"><MathText text={option} /></span>
              {right && <><Check size={20} className="text-good" aria-hidden /><span className="sr-only">Correct answer</span></>}
              {wrong && <><X size={20} className="text-bad" aria-hidden /><span className="sr-only">Your answer, wrong</span></>}
            </button>
          )
        })}
      </div>
      {shown && explanation && <div className="mt-5 rounded-lg bg-page p-4"><h3 className="font-bold">Why {LETTERS[correct]} is right</h3><div className="scroll-x mt-1 whitespace-pre-line leading-relaxed"><MathText text={explanation} /></div></div>}
    </article>
  )
}
