import { serverSupabaseClient } from '#supabase/server'

export default defineEventHandler(async event => {
  setResponseHeader(event, 'Cache-Control', 'no-store')
  const db = await serverSupabaseClient(event)
  const { data, error } = await db.from('system_settings')
    .select('setting_value').eq('setting_key', 'sports_day_plan').maybeSingle()
  if (error) throw createError({ statusCode: 502, statusMessage: 'Could not load sports plan' })
  return { plan: data?.setting_value?.visible === true ? data.setting_value : null }
})
