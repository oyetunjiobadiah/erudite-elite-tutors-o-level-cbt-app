'use client'
import { createContext, useContext, useEffect, useState } from 'react'
import { mergeResults, setOwner, write } from '@/lib/store'
import { normaliseSubjects } from '@/lib/subjects'
import { supabase } from '@/lib/supabase'
import type { Result } from '@/lib/types'

export type Account = { id: string; name: string; preview: boolean }
type Auth = { ready: boolean; account: Account | null }

const GUEST: Auth = { ready: true, account: { id: 'guest', name: 'Student', preview: true } }
const AuthContext = createContext<Auth>({ ready: false, account: null })
export const useAuth = () => useContext(AuthContext)

// Brings this account's subjects and results onto the device (for example on a new phone).
async function pull(userId: string) {
  if (!supabase) return
  const [profile, results] = await Promise.all([
    supabase.from('profiles').select('subjects').eq('id', userId).maybeSingle(),
    supabase.from('exam_results').select('id, exam, subject, mode, topic, score, total, late, topics, finished_at').order('finished_at', { ascending: false }).limit(200),
  ])
  const { data } = await supabase.auth.getSession()
  if (data.session?.user.id !== userId) return   // someone else logged in while this was loading
  if (profile.data) write('subjects', normaliseSubjects(profile.data.subjects))
  if (results.data) mergeResults(results.data.map(({ finished_at, ...r }) => ({ ...r, finishedAt: finished_at }) as Result))
}

export async function saveSubjects(account: Account, subjects: string[]) {
  const list = normaliseSubjects(subjects)
  if (supabase && !account.preview) {
    const { error } = await supabase.from('profiles').update({ subjects: list }).eq('id', account.id)
    if (error) throw new Error('Your subjects could not be saved. Check your internet and try again.')
  }
  write('subjects', list)
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [auth, setAuth] = useState<Auth>(supabase ? { ready: false, account: null } : GUEST)
  useEffect(() => {
    if (!supabase) return
    let current = ''
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      const user = session?.user
      const id = user?.id ?? ''
      setOwner(id || 'guest')
      setAuth((was) => was.ready && (was.account?.id ?? '') === id ? was
        : { ready: true, account: user ? { id, name: String(user.user_metadata?.full_name || 'Student'), preview: false } : null })
      if (id && id !== current) setTimeout(() => void pull(id).catch(() => {}), 0)   // Supabase calls must not run inside this callback
      current = id
    })
    return () => data.subscription.unsubscribe()
  }, [])
  return <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>
}
