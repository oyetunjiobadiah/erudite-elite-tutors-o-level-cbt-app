// What the results say about a student. Pure functions (see tests/).
import type { Result } from './types.ts'
import { percent } from './grading.ts'

// Newest full paper in each subject, as a percentage. Results come newest first.
export function latestPapers(results: Result[]): Record<string, number> {
  const out: Record<string, number> = {}
  for (const r of results) if (r.mode === 'exam' && !(r.subject in out)) out[r.subject] = percent(r.score, r.total)
  return out
}

export type TopicScore = { subject: string; topic: string; score: number; total: number; pct: number }

// Every topic with at least `min` questions answered, weakest first.
export function topicScores(results: Result[], min = 3): TopicScore[] {
  const sum = new Map<string, TopicScore>()
  for (const r of results) for (const [topic, t] of Object.entries(r.topics)) {
    const key = `${r.subject}|${topic}`
    const s = sum.get(key) ?? { subject: r.subject, topic, score: 0, total: 0, pct: 0 }
    s.score += t.score; s.total += t.total; s.pct = percent(s.score, s.total)
    sum.set(key, s)
  }
  return [...sum.values()].filter((s) => s.total >= min).sort((a, b) => a.pct - b.pct || b.total - a.total)
}
