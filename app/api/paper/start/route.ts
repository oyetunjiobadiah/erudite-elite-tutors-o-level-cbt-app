// POST { exam, subject, mode, topic?, count?, minutes? } -> a paper WITHOUT answers, plus its signed token
import { randomUUID } from 'node:crypto'
import { isExam, paperFormat } from '@/lib/exams'
import { subjectBySlug } from '@/lib/subjects'
import type { Mode, Paper } from '@/lib/types'
import { forExam, loadBank } from '@/lib/server/bank'
import { ApiError, limit, route } from '@/lib/server/context'
import { hideAnswer, pickQuestions } from '@/lib/server/paper'
import { sealPaper } from '@/lib/server/token'

const between = (v: unknown, min: number, max: number, otherwise: number) => {
  const n = Math.round(Number(v))
  return Number.isFinite(n) && v != null ? Math.min(max, Math.max(min, n)) : otherwise
}

export const POST = route(async (body, ctx) => {
  const { exam } = body
  const subject = String(body.subject ?? '')
  const mode = body.mode as Mode
  if (!isExam(exam) || !subjectBySlug(subject) || !['exam', 'practice', 'study'].includes(mode)) throw new ApiError(400, 'Choose an exam, a subject and a mode.')
  await limit(ctx, 'start', 40, 3600)

  const format = paperFormat(exam, subject)
  const topic = mode !== 'exam' && typeof body.topic === 'string' && body.topic ? body.topic : null
  const pool = forExam(await loadBank(subject), exam).filter((q) => !topic || q.topic === topic)
  if (!pool.length) throw new ApiError(404, 'There are no questions here yet.')

  const count = mode === 'exam' ? format.questions : between(body.count, 5, 100, 20)
  const minutes = mode === 'exam' ? format.minutes : mode === 'study' || body.minutes == null ? null : between(body.minutes, 5, 180, 30)
  const picked = pickQuestions(pool, count)
  const id = randomUUID()
  const token = sealPaper({ id, uid: ctx.uid, exam, subject, mode, topic, ids: picked.map((q) => q.id), start: Date.now(), minutes }, ctx.secret)
  return { token, id, exam, subject, mode, topic, minutes, questions: picked.map(hideAnswer) } satisfies Paper
})
