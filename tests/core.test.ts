import assert from 'node:assert/strict'
import { test } from 'node:test'
import { creditCheck, gradeFor } from '../lib/grading.ts'
import { latestPapers, topicScores } from '../lib/insights.ts'
import { MAX_SUBJECTS, SUBJECTS, normaliseSubjects } from '../lib/subjects.ts'
import type { BankQuestion, Result } from '../lib/types.ts'
import { cleanAnswers, hideAnswer, markPaper, pickQuestions } from '../lib/server/paper.ts'
import { openPaper, sealPaper } from '../lib/server/token.ts'

const q = (id: string, topic = 'T', correct = 1): BankQuestion => ({ id, topic, question: id, options: ['a', 'b', 'c', 'd'], correct, explanation: 'because' })
const result = (r: Partial<Result>): Result => ({ id: 'x', exam: 'waec', subject: 'english', mode: 'exam', topic: null, score: 1, total: 2, late: false, topics: {}, finishedAt: '2027-01-01', ...r })

test('grades change exactly at their boundaries', () => {
  const at = (n: number) => gradeFor(n).grade
  assert.deepEqual([100, 75, 74, 70, 69, 65, 64, 60, 59, 55, 54, 50, 49, 45, 44, 40, 39, 0].map(at),
    ['A1', 'A1', 'B2', 'B2', 'B3', 'B3', 'C4', 'C4', 'C5', 'C5', 'C6', 'C6', 'D7', 'D7', 'E8', 'E8', 'F9', 'F9'])
})

test('five credits only count with English and Mathematics', () => {
  assert.equal(creditCheck({ english: 50, mathematics: 50, biology: 50, chemistry: 50, physics: 50 }).met, true)
  assert.equal(creditCheck({ english: 49, mathematics: 90, biology: 90, chemistry: 90, physics: 90, economics: 90 }).met, false)
  assert.equal(creditCheck({ english: 90, mathematics: 90, biology: 90, chemistry: 90 }).met, false)
})

test('subject lists keep the compulsory two and the limit of nine', () => {
  assert.deepEqual(normaliseSubjects(['biology', 'biology', 'nonsense']), ['english', 'mathematics', 'biology'])
  assert.deepEqual(normaliseSubjects(null), ['english', 'mathematics'])
  assert.equal(normaliseSubjects(SUBJECTS.map((s) => s.slug)).length, MAX_SUBJECTS)
})

test('a paper covers every topic before repeating one, with no repeated question', () => {
  const pool = [...Array.from({ length: 50 }, (_, i) => q(`a${i}`, 'Big')), q('b', 'Small'), q('c', 'Tiny')]
  const paper = pickQuestions(pool, 10)
  assert.equal(paper.length, 10)
  assert.equal(new Set(paper.map((x) => x.id)).size, 10)
  assert.deepEqual(new Set(paper.map((x) => x.topic)), new Set(['Big', 'Small', 'Tiny']))
  assert.equal(pickQuestions(pool, 500).length, pool.length)
})

test('questions sent to the browser carry no answer or explanation', () => {
  assert.deepEqual(Object.keys(hideAnswer(q('a'))).sort(), ['id', 'options', 'question', 'topic'])
})

test('marking counts right answers by topic and ignores impossible ones', () => {
  const paper = [q('a', 'X'), q('b', 'X'), q('c', 'Y')]
  const answers = cleanAnswers(paper, { a: 1, b: 0, c: 9, other: 1 })
  assert.deepEqual(answers, { a: 1, b: 0 })
  const m = markPaper(paper, answers)
  assert.equal(m.score, 1)
  assert.deepEqual(m.topics, { X: { score: 1, total: 2 }, Y: { score: 0, total: 1 } })
  assert.deepEqual(m.review.map((r) => r.picked), [1, 0, null])
})

test('a signed paper cannot be changed', () => {
  const paper = { id: '1', uid: 'u', exam: 'waec', subject: 'english', mode: 'exam', topic: null, ids: ['a'], start: 1, minutes: 60 }
  const token = sealPaper(paper, 'secret')
  assert.deepEqual(openPaper(token, 'secret'), paper)
  assert.equal(openPaper(token, 'other'), null)
  const forged = Buffer.from(JSON.stringify({ ...paper, mode: 'study' })).toString('base64url')
  assert.equal(openPaper(`${forged}.${token.split('.')[1]}`, 'secret'), null)
  for (const junk of [null, '', 'a', 'a.b', 'a.b.c', 5]) assert.equal(openPaper(junk, 'secret'), null)
})

test('insights use the newest full paper and list weak topics first', () => {
  const rs = [
    result({ id: '1', mode: 'practice', score: 2, total: 2 }),
    result({ id: '2', score: 1, total: 4, topics: { A: { score: 1, total: 3 }, B: { score: 0, total: 1 } } }),
    result({ id: '3', score: 4, total: 4, topics: { C: { score: 3, total: 3 } } }),
  ]
  assert.deepEqual(latestPapers(rs), { english: 25 })
  assert.deepEqual(topicScores(rs).map((t) => t.topic), ['A', 'C'])
})
