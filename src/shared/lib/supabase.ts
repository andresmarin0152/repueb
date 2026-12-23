import type { SupabaseClient } from '@supabase/supabase-js'
import { ENV } from '@/shared/config/env'

let client: Promise<SupabaseClient> | undefined

const connect = async () => {
  const { SUPABASE_URL: url, SUPABASE_PUBLISHABLE_KEY: key } = ENV
  if (!url || !key) throw new Error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_PUBLISHABLE_KEY. See .env.example.')
  const { createClient } = await import('@supabase/supabase-js')
  return createClient(url, key, { auth: { persistSession: false } })
}

export const supabase = () => (client ??= connect())
