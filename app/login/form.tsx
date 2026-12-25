'use client'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useAuth } from '@/components/auth'
import { Button, ButtonLink, Notice, Panel } from '@/components/ui'
import { BRAND } from '@/lib/brand'
import { supabase } from '@/lib/supabase'

const STATES = ['Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno', 'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'FCT Abuja', 'Gombe', 'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi', 'Kwara', 'Lagos', 'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau', 'Rivers', 'Sokoto', 'Taraba', 'Yobe', 'Zamfara']
const field = 'mt-1 block min-h-11 w-full rounded-lg border border-line bg-white px-3 text-base'

export function LoginForm({ startNew }: { startNew: boolean }) {
  const router = useRouter()
  const { account } = useAuth()
  const [isNew, setIsNew] = useState(startNew)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  useEffect(() => { if (account && !account.preview) router.replace('/dashboard') }, [account, router])

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!supabase) return
    const f = new FormData(e.currentTarget)
    const text = (k: string) => String(f.get(k) ?? '').trim()
    const login = { email: text('email'), password: String(f.get('password') ?? '') }
    setBusy(true); setError('')
    const { data, error: failed } = isNew
      ? await supabase.auth.signUp({ ...login, options: { data: { full_name: text('name'), phone: text('phone'), state: text('state') } } })
      : await supabase.auth.signInWithPassword(login)
    setBusy(false)
    if (failed) setError(failed.message)
    else if (!data.session) setSent(true)
  }

  return (
    <main className="grid min-h-dvh place-items-center px-4 py-10">
      <Panel className="w-full max-w-md p-6 sm:p-8">
        <Image src="/logo.png" alt="" width={56} height={56} className="size-14 object-contain" />
        <h1 className="mt-3 font-display text-2xl font-bold">{isNew ? 'Create your account' : 'Log in'}</h1>
        <p className="text-ink-soft">{BRAND.name}</p>
        {!supabase ? (
          <div className="mt-5 space-y-4">
            <Notice>Accounts open once the database is connected. Until then you can look around and try the papers.</Notice>
            <ButtonLink href="/dashboard" className="w-full">Open the preview</ButtonLink>
          </div>
        ) : sent ? (
          <div className="mt-5"><Notice>Check your email and tap the link to confirm your account. Then come back and log in.</Notice></div>
        ) : (
          <form onSubmit={submit} className="mt-5 space-y-4">
            {isNew && <>
              <label className="block font-semibold">Full name<input name="name" required maxLength={100} autoComplete="name" className={field} /></label>
              <label className="block font-semibold">Phone (WhatsApp)<input name="phone" type="tel" required minLength={10} maxLength={20} autoComplete="tel" className={field} /></label>
              <label className="block font-semibold">State<select name="state" required defaultValue="" className={field}><option value="" disabled>Choose your state</option>{STATES.map((s) => <option key={s}>{s}</option>)}</select></label>
            </>}
            <label className="block font-semibold">Email<input name="email" type="email" required autoComplete="email" className={field} /></label>
            <label className="block font-semibold">Password<input name="password" type="password" required minLength={isNew ? 8 : undefined} autoComplete={isNew ? 'new-password' : 'current-password'} className={field} />
              {isNew && <span className="text-sm font-normal text-ink-soft">At least 8 characters</span>}</label>
            {error && <Notice tone="bad">{error}</Notice>}
            <Button type="submit" disabled={busy} className="w-full">{busy ? 'Please wait…' : isNew ? 'Create account' : 'Log in'}</Button>
            <button type="button" onClick={() => { setIsNew(!isNew); setError('') }} className="min-h-11 w-full font-semibold underline">{isNew ? 'I already have an account' : 'Create a new account'}</button>
          </form>
        )}
      </Panel>
    </main>
  )
}
