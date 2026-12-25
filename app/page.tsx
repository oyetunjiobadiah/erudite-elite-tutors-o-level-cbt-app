import Image from 'next/image'
import { ButtonLink } from '@/components/ui'
import { BRAND } from '@/lib/brand'
import { GRADES } from '@/lib/grading'

export default function Home() {
  return (
    <main className="flex min-h-dvh flex-col bg-ink text-white">
      <header className="mx-auto flex w-full max-w-5xl items-center gap-3 px-5 py-5">
        <Image src="/logo.png" alt="" width={44} height={44} className="size-11 rounded-full bg-white object-contain p-1" />
        <p className="font-display text-lg font-bold">{BRAND.name}</p>
        <ButtonLink href="/login" kind="outline" className="ml-auto">Log in</ButtonLink>
      </header>
      <div className="mx-auto grid w-full max-w-5xl flex-1 items-center gap-10 px-5 py-10 md:grid-cols-[1.3fr_1fr]">
        <div>
          <h1 className="font-display text-4xl font-bold leading-[1.08] text-balance sm:text-6xl">Know your WAEC and NECO grade before the exam does.</h1>
          <p className="mt-5 max-w-prose text-lg text-white/85">Sit timed objective papers in your own subjects. Each one is marked at once, with the correction for every question and the topics to work on next.</p>
          <ButtonLink href="/login?new=1" kind="gold" className="mt-8 px-6 text-base">Create a free account</ButtonLink>
        </div>
        <div>
          <table className="w-full border-collapse text-left">
            <caption className="pb-3 text-left text-white/85">How your score becomes a grade</caption>
            <tbody>
              {GRADES.map((g, i) => (
                <tr key={g.grade} className="border-t border-white/20">
                  <th scope="row" className={`py-2 font-display text-xl font-bold ${g.from >= 50 ? 'text-gold' : 'text-white/70'}`}>{g.grade}</th>
                  <td>{g.remark}</td>
                  <td className="text-right tabular-nums">{i === 0 ? `${g.from}% and above` : i === GRADES.length - 1 ? `Below ${GRADES[i - 1].from}%` : `${g.from}–${GRADES[i - 1].from - 1}%`}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <footer className="mx-auto w-full max-w-5xl px-5 py-6 text-sm text-white/75">{BRAND.owner}. {BRAND.slogan}.</footer>
    </main>
  )
}
