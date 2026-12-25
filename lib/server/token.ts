// A signed paper. The browser holds it during the exam but cannot change it, so nobody can ask for the answers
// to questions they were not given, or give themselves more time.
import { createHmac, timingSafeEqual } from 'node:crypto'

export type PaperToken = {
  id: string; uid: string; exam: string; subject: string; mode: string; topic: string | null
  ids: string[]; start: number; minutes: number | null
}

const sign = (body: string, secret: string) => createHmac('sha256', secret).update(body).digest('base64url')

export function sealPaper(p: PaperToken, secret: string) {
  const body = Buffer.from(JSON.stringify(p)).toString('base64url')
  return `${body}.${sign(body, secret)}`
}

export function openPaper(token: unknown, secret: string): PaperToken | null {
  if (typeof token !== 'string' || token.length > 20000) return null
  const [body, sig, extra] = token.split('.')
  if (!body || !sig || extra !== undefined) return null
  const want = Buffer.from(sign(body, secret)), got = Buffer.from(sig)
  if (want.length !== got.length || !timingSafeEqual(want, got)) return null
  try { return JSON.parse(Buffer.from(body, 'base64url').toString()) } catch { return null }
}
