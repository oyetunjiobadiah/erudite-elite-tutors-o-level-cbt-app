// Choosing and marking questions. Pure functions: no files, no database (see tests/).
import type { BankQuestion, PaperQuestion, ReviewItem } from '../types.ts'

export function shuffle<T>(list: T[], random: () => number = Math.random): T[] {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// Takes one question from each topic in turn, so a full paper covers the syllabus instead of a lucky few topics.
export function pickQuestions(pool: BankQuestion[], count: number, random?: () => number): BankQuestion[] {
  const byTopic = new Map<string, BankQuestion[]>()
  for (const q of shuffle(pool, random)) byTopic.set(q.topic, [...(byTopic.get(q.topic) ?? []), q])
  const queues = shuffle([...byTopic.values()], random)
  const out: BankQuestion[] = []
  while (out.length < count && queues.some((q) => q.length)) {
    for (const queue of queues) {
      const q = queue.pop()
      if (q && out.length < count) out.push(q)
    }
  }
  return shuffle(out, random)
}

export const hideAnswer = ({ id, topic, question, options, diagram }: BankQuestion): PaperQuestion =>
  ({ id, topic, question, options, ...(diagram ? { diagram } : {}) })

// Keeps only real choices: a question on this paper, and an option that exists.
export function cleanAnswers(questions: BankQuestion[], raw: unknown): Record<string, number> {
  const given = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {}
  const out: Record<string, number> = {}
  for (const q of questions) {
    const v = given[q.id]
    if (typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < q.options.length) out[q.id] = v
  }
  return out
}

export function markPaper(questions: BankQuestion[], answers: Record<string, number>) {
  let score = 0
  const topics: Record<string, { score: number; total: number }> = {}
  const review: ReviewItem[] = questions.map((q) => {
    const picked = answers[q.id] ?? null
    const t = (topics[q.topic] ??= { score: 0, total: 0 })
    t.total++
    if (picked === q.correct) { score++; t.score++ }
    return { ...hideAnswer(q), correct: q.correct, explanation: q.explanation, picked }
  })
  return { score, total: questions.length, topics, review }
}
