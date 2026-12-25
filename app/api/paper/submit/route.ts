// POST { token, answers: { questionId: optionIndex } } -> the result and corrections. The first submission counts.
import type { ExamId } from '@/lib/exams'
import type { Mode, Result } from '@/lib/types'
import { ApiError, limit, route } from '@/lib/server/context'
import { readPaper } from '@/lib/server/open'
import { cleanAnswers, markPaper } from '@/lib/server/paper'

const GRACE_MS = 2 * 60_000   // slow networks

export const POST = route(async (body, ctx) => {
  const { paper, questions } = await readPaper(body.token, ctx)
  await limit(ctx, 'submit', 60, 3600)

  let answers = cleanAnswers(questions, body.answers)
  let marked = markPaper(questions, answers)
  let finishedAt = new Date().toISOString()
  let late = paper.minutes != null && Date.now() > paper.start + paper.minutes * 60_000 + GRACE_MS

  if (ctx.db) {
    const { error } = await ctx.db.from('exam_results').insert({
      id: paper.id, user_id: ctx.uid, exam: paper.exam, subject: paper.subject, mode: paper.mode, topic: paper.topic,
      score: marked.score, total: marked.total, late, topics: marked.topics, answers,
      started_at: new Date(paper.start).toISOString(), finished_at: finishedAt,
    })
    if (error?.code === '23505') {
      // sent twice: return the first submission, so seeing the answers and sending again changes nothing
      const { data } = await ctx.db.from('exam_results').select('answers, late, finished_at').eq('id', paper.id).eq('user_id', ctx.uid).single()
      if (!data) throw new ApiError(409, 'This paper was already submitted.')
      answers = cleanAnswers(questions, data.answers)
      marked = markPaper(questions, answers)
      late = data.late
      finishedAt = data.finished_at
    } else if (error) {
      console.error('saving result failed', error.message)
      throw new ApiError(503, 'Your paper could not be saved. Your answers are still on this device, so press Submit again.')
    }
  }

  const result: Result = {
    id: paper.id, exam: paper.exam as ExamId, subject: paper.subject, mode: paper.mode as Mode, topic: paper.topic,
    score: marked.score, total: marked.total, late, topics: marked.topics, finishedAt,
  }
  return { result, review: marked.review }
})
