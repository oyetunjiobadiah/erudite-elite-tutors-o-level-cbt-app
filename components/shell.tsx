'use client'
import { BookCheck, ChartNoAxesColumn, ClipboardList, LogOut, PencilLine } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { BRAND } from '@/lib/brand'
import { supabase } from '@/lib/supabase'
import { useAuth } from './auth'

const NAV = [
  { href: '/dashboard', label: 'Result slip', icon: ClipboardList },
  { href: '/practice', label: 'Practise', icon: PencilLine },
  { href: '/progress', label: 'Progress', icon: ChartNoAxesColumn },
  { href: '/subjects', label: 'Subjects', icon: BookCheck },
]

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname()
  const router = useRouter()
  const { ready, account } = useAuth()
  useEffect(() => { if (ready && !account) router.replace('/login') }, [ready, account, router])
  if (!account) return <p className="p-10 text-center text-ink-soft">Opening your account…</p>

  return (
    <div className="lg:grid lg:grid-cols-[15rem_1fr]">
      <aside className="bg-ink text-white lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col">
        <div className="flex items-center gap-3 px-4 py-3 lg:px-5 lg:py-6">
          <Image src="/logo.png" alt="" width={40} height={40} className="size-10 rounded-full bg-white object-contain p-1" />
          <Link href="/dashboard" className="font-display text-lg font-bold leading-tight">{BRAND.name}</Link>
          {supabase && <button type="button" onClick={() => supabase?.auth.signOut()} className="ml-auto grid size-11 place-items-center lg:hidden" aria-label="Log out"><LogOut size={20} /></button>}
        </div>
        {/* bottom bar on phones, side list on computers */}
        <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 bg-ink pb-[env(safe-area-inset-bottom)] lg:static lg:flex lg:flex-col lg:gap-1 lg:px-3">
          {NAV.map(({ href, label, icon: Icon }) => {
            const on = path.startsWith(href)
            return (
              <Link key={href} href={href} aria-current={on ? 'page' : undefined}
                className={`flex min-h-14 flex-col items-center justify-center gap-1 text-xs font-semibold lg:min-h-11 lg:flex-row lg:justify-start lg:gap-3 lg:rounded-lg lg:px-3 lg:text-[15px] ${on ? 'text-gold lg:bg-white/10' : 'text-white/80 hover:text-white'}`}>
                <Icon size={20} aria-hidden />{label}
              </Link>
            )
          })}
        </nav>
        <div className="mt-auto hidden px-5 py-5 text-sm text-white/80 lg:block">
          <p className="font-semibold text-white">{account.name}</p>
          {supabase && <button type="button" onClick={() => supabase?.auth.signOut()} className="mt-2 inline-flex min-h-11 items-center gap-2 hover:text-white"><LogOut size={16} aria-hidden />Log out</button>}
        </div>
      </aside>
      <div className="min-w-0 pb-24 lg:pb-10">
        {account.preview && <p className="bg-gold-pale px-4 py-2 text-center text-sm">Preview: the database is not connected, so results stay on this device.</p>}
        <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:py-10">{children}</main>
      </div>
    </div>
  )
}
