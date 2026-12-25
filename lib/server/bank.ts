import 'server-only'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import type { BankQuestion } from '../types'
import type { ExamId } from '../exams'
import { SUBJECTS, subjectBySlug } from '../subjects'

const cache = new Map<string, Promise<BankQuestion[]>>()

export function loadBank(slug: string): Promise<BankQuestion[]> {
  if (!subjectBySlug(slug)) return Promise.resolve([])   // also stops odd file paths
  let bank = cache.get(slug)
  if (!bank) {
    bank = readFile(path.join(process.cwd(), 'content', 'questions', `${slug}.json`), 'utf8')
      .then((text) => JSON.parse(text) as BankQuestion[])
      .catch((e) => {
        if (e?.code === 'ENOENT') return []   // no questions written for this subject yet
        cache.delete(slug)
        throw e
      })
    cache.set(slug, bank)
  }
  return bank
}

export const forExam = (bank: BankQuestion[], exam: ExamId) => bank.filter((q) => !q.exams || q.exams.includes(exam))

export type Catalog = Record<string, { total: number; topics: { name: string; count: number }[] }>

// Topic names and counts for the practice screens (no questions).
export async function loadCatalog(): Promise<Catalog> {
  const out: Catalog = {}
  for (const { slug } of SUBJECTS) {
    const counts = new Map<string, number>()
    const bank = await loadBank(slug)
    for (const q of bank) counts.set(q.topic, (counts.get(q.topic) ?? 0) + 1)
    out[slug] = { total: bank.length, topics: [...counts].map(([name, count]) => ({ name, count })) }
  }
  return out
}
