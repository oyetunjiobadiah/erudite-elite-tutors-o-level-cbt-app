// POST { token, question } -> the answer to ONE question. Study mode only.
import { ApiError, limit, route } from '@/lib/server/context'
import { readPaper } from '@/lib/server/open'

export const POST = route(async (body, ctx) => {
  const { paper, questions } = await readPaper(body.token, ctx)
  if (paper.mode !== 'study') throw new ApiError(403, 'Answers show after you submit this paper.')
  await limit(ctx, 'check', 600, 3600)
  const q = questions.find((x) => x.id === body.question)
  if (!q) throw new ApiError(404, 'That question is not on this paper.')
  return { correct: q.correct, explanation: q.explanation }
})
