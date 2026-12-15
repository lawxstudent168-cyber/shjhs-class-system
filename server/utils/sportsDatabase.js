import { createClient } from '@supabase/supabase-js'
import { serverSupabaseClient } from '#supabase/server'

export async function sportsDatabase(event, { write = false } = {}) {
  const config = useRuntimeConfig(event)
  const url = config.public.supabase?.url || process.env.SUPABASE_URL
  const key = config.supabase?.secretKey || config.supabase?.serviceKey ||
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY ||
    config.privateMediaServiceKey || process.env.NUXT_STUDENT_BROADCAST_SERVICE_KEY
  if (url && key) return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
  if (write) throw createError({ statusCode: 503, statusMessage: 'Sports database configuration required' })
  return serverSupabaseClient(event)
}

export function sportsDatabaseError(error, operation) {
  console.error('[sports-day] database error', operation, error.code || 'unknown')
  throw createError({ statusCode: 502, statusMessage: 'Sports database request failed' })
}
