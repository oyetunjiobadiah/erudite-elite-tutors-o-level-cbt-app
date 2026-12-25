import 'server-only'
import type { BankQuestion } from '../types'
import { loadBank } from './bank'
import { ApiError, type Context } from './context'
import { openPaper } from './token'

// Checks a signed paper belongs to this student and loads its questions in the same order.
export async function readPaper(token: unknown, ctx: Context) {
  const paper = openPaper(token, ctx.secret)
  if (!paper || paper.uid !== ctx.uid) throw new ApiError(400, 'This paper is not valid. Please start a new one.')
  const byId = new Map((await loadBank(paper.subject)).map((q) => [q.id, q]))
  const questions = paper.ids.map((id) => byId.get(id)).filter((q): q is BankQuestion => !!q)
  return { paper, questions }
}
