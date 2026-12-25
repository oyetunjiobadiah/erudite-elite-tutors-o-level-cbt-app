'use client'
// What is kept on this device. Every account has its own space, so two students sharing a phone never see each other's work.
import { useSyncExternalStore } from 'react'
import type { Result, ReviewItem, Session } from './types'

export type Review = { result: Result; items: ReviewItem[] }
type Shape = { subjects: string[]; results: Result[]; reviews: Review[]; session: Session | null; exam: 'waec' | 'neco' }

const DEFAULTS: Shape = { subjects: ['english', 'mathematics'], results: [], reviews: [], session: null, exam: 'waec' }
const listeners = new Set<() => void>()
const cache = new Map<string, { raw: string | null; value: unknown }>()
let owner = 'guest'

const keyOf = (name: keyof Shape) => `olevel:${owner}:${name}`
const tell = () => listeners.forEach((l) => l())
export function setOwner(id: string) { if (id !== owner) { owner = id; tell() } }

export function read<K extends keyof Shape>(name: K): Shape[K] {
  if (typeof window === 'undefined') return DEFAULTS[name]
  const key = keyOf(name)
  let raw: string | null = null
  try { raw = localStorage.getItem(key) } catch {}
  const hit = cache.get(key)
  if (hit && hit.raw === raw) return hit.value as Shape[K]
  let value: unknown = DEFAULTS[name]
  try { if (raw !== null) value = JSON.parse(raw) } catch {}
  cache.set(key, { raw, value })
  return value as Shape[K]
}

// Returns false when the device has no room left.
export function write<K extends keyof Shape>(name: K, value: Shape[K]): boolean {
  try { localStorage.setItem(keyOf(name), JSON.stringify(value)) } catch { return false }
  tell()
  return true
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  window.addEventListener('storage', l)
  return () => { listeners.delete(l); window.removeEventListener('storage', l) }
}
export const useStored = <K extends keyof Shape>(name: K): Shape[K] =>
  useSyncExternalStore(subscribe, () => read(name), () => DEFAULTS[name])

export function mergeResults(incoming: Result[]) {
  const all = new Map([...read('results'), ...incoming].map((r) => [r.id, r]))
  write('results', [...all.values()].sort((a, b) => b.finishedAt.localeCompare(a.finishedAt)).slice(0, 200))
}

// Corrections are large, so only the newest ones stay on the device.
export function saveReview(review: Review) {
  const list = [review, ...read('reviews').filter((r) => r.result.id !== review.result.id)]
  for (let keep = 15; keep > 0; keep = Math.floor(keep / 2)) if (write('reviews', list.slice(0, keep))) return
}
