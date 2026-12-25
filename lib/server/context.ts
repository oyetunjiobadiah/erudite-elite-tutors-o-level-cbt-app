import 'server-only'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message) }
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
const live = process.env.NODE_ENV === 'production'

function paperSecret() {
  const s = process.env.PAPER_SECRET
  if (s && s.length >= 32) return s
  if (live) throw new ApiError(503, 'The exam service is not set up yet (PAPER_SECRET).')
  return 'development-only-secret-never-used-on-the-live-site'
}

export type Context = { uid: string; db: SupabaseClient | null; secret: string }

// Who is asking? With no database the app runs in preview mode as "guest". On a live site that needs PREVIEW_MODE=on.
export async function getContext(req: Request): Promise<Context> {
  const secret = paperSecret()
  if (!url) {
    if (live && process.env.PREVIEW_MODE !== 'on') throw new ApiError(503, 'The database is not connected yet.')
    return { uid: 'guest', db: null, secret }
  }
  if (!serviceKey) throw new ApiError(503, 'The exam service is not set up yet (SUPABASE_SERVICE_ROLE_KEY).')
  const db = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } })
  const token = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '')
  const { data } = token ? await db.auth.getUser(token) : { data: { user: null } }
  if (!data.user) throw new ApiError(401, 'Please log in again.')
  return { uid: data.user.id, db, secret }
}

// At most `max` calls in `seconds`. This is what stops someone copying the question bank one paper at a time.
export async function limit(ctx: Context, action: string, max: number, seconds: number) {
  if (!ctx.db) return
  const { data, error } = await ctx.db.rpc('rate_hit', { p_key: `${action}:${ctx.uid}`, p_max: max, p_seconds: seconds })
  if (error) throw new ApiError(503, 'The exam service is not ready. Please try again.')
  if (data === false) throw new ApiError(429, 'You are going too fast. Wait a little, then try again.')
}

// Wraps a route: reads the JSON body and turns errors into clear answers.
export const route = (handler: (body: Record<string, unknown>, ctx: Context) => Promise<unknown>) => async (req: Request) => {
  try {
    const ctx = await getContext(req)
    const body = await req.json().catch(() => null)
    if (!body || typeof body !== 'object') throw new ApiError(400, 'Nothing was sent.')
    return Response.json(await handler(body as Record<string, unknown>, ctx))
  } catch (e) {
    if (e instanceof ApiError) return Response.json({ error: e.message }, { status: e.status })
    console.error(e)
    return Response.json({ error: 'Something went wrong. Please try again.' }, { status: 500 })
  }
}
