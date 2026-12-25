import { createClient } from '@supabase/supabase-js'

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

// null until the database is connected: the app then runs in preview mode and keeps everything on this device.
export const supabase = url && key ? createClient(url, key) : null
