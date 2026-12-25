'use client'
import { supabase } from './supabase'

export async function api<T>(path: string, body: unknown): Promise<T> {
  const token = supabase ? (await supabase.auth.getSession()).data.session?.access_token : null
  let res: Response
  try {
    res = await fetch(`/api/${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify(body),
    })
  } catch { throw new Error('No internet connection. Check your network and try again.') }
  const data = await res.json().catch(() => null)
  if (!res.ok || !data) throw new Error(data?.error ?? 'Something went wrong. Please try again.')
  return data as T
}
