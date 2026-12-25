import Link from 'next/link'

const KIND = {
  primary: 'bg-ink text-white hover:bg-[#16337d]',
  gold: 'bg-gold text-ink hover:bg-[#e0bd4b]',
  outline: 'border border-line bg-white text-ink hover:border-ink',
  danger: 'bg-bad text-white hover:bg-[#962019]',
}
type Look = { kind?: keyof typeof KIND; className?: string; children: React.ReactNode }
const look = (kind: keyof typeof KIND, className: string) =>
  `inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 py-2 text-[15px] font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${KIND[kind]} ${className}`

export function Button({ kind = 'primary', className = '', ...rest }: Look & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" {...rest} className={look(kind, className)} />
}
export function ButtonLink({ kind = 'primary', className = '', href, children }: Look & { href: string }) {
  return <Link href={href} className={look(kind, className)}>{children}</Link>
}
export function Panel({ className = '', children }: { className?: string; children: React.ReactNode }) {
  return <section className={`rounded-xl border border-line bg-white ${className}`}>{children}</section>
}
export function PageTitle({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <header className="mb-5">
      <h1 className="font-display text-2xl font-bold sm:text-3xl">{title}</h1>
      {children && <p className="mt-1 max-w-prose text-ink-soft">{children}</p>}
    </header>
  )
}
export function Notice({ tone = 'gold', children }: { tone?: 'gold' | 'bad'; children: React.ReactNode }) {
  return <p role={tone === 'bad' ? 'alert' : undefined} className={`rounded-lg px-4 py-3 text-sm ${tone === 'bad' ? 'bg-bad-pale text-bad' : 'bg-gold-pale'}`}>{children}</p>
}
export function Choice({ on, className = '', ...rest }: { on: boolean } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" aria-pressed={on} {...rest} className={`min-h-11 rounded-lg border px-4 text-[15px] font-semibold transition-colors ${on ? 'border-ink bg-ink text-white' : 'border-line bg-white hover:border-ink'} ${className}`} />
}
