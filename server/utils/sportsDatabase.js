import { createClient } from '@supabase/supabase-js'
import { serverSupabaseClient } from '#supabase/server'

export async function sportsDatabase(event, { write = false } = {}) {
  const config = useRuntimeConfig(event)
  const url = config.public.supabase?.url || process.env.SUPABASE_URL
  const key = config.supabase?.secretKey || config.supabase?.serviceKey ||
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY ||
    matchingKey(url, config.privateMediaSupabaseUrl, config.privateMediaServiceKey) ||
    matchingKey(url, process.env.NUXT_STUDENT_BROADCAST_SUPABASE_URL, process.env.NUXT_STUDENT_BROADCAST_SERVICE_KEY)
  if (url && key) return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
  if (write) throw createError({ statusCode: 503, statusMessage: 'Sports database configuration required' })
  return serverSupabaseClient(event)
}

function matchingKey(url, keyUrl, key) {
  if (!url || !key) return undefined
  if (keyUrl && keyUrl.replace(/\/$/, '') !== url.replace(/\/$/, '')) return undefined
  // Legacy service-role tokens include the issuing project's reference.
  try {
    const payload = JSON.parse(Buffer.from(key.split('.')[1], 'base64url').toString())
    if (payload.ref && new URL(url).hostname.endsWith('.supabase.co') &&
        payload.ref !== new URL(url).hostname.split('.')[0]) return undefined
  } catch { /* Opaque Supabase secret keys have no JWT payload. */ }
  return key
}

export function sportsDatabaseError(error, operation) {
  console.error('[sports-day] database error', operation, error.code || (/invalid api key|invalid jwt/i.test(error.message || '') ? 'invalid-key' : /fetch failed|network/i.test(error.message || '') ? 'network' : 'unknown'))
  throw createError({ statusCode: 502, statusMessage: 'Sports database request failed' })
}
