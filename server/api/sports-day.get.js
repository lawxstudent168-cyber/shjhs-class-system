import { mediaClient } from '../utils/privateMessageMedia.js'

export default defineEventHandler(async event => {
  setResponseHeader(event, 'Cache-Control', 'no-store')
  const config = useRuntimeConfig(event)
  if (!config.privateMediaServiceKey && !process.env.NUXT_STUDENT_BROADCAST_SERVICE_KEY) return { plan: null }
  const { data, error } = await mediaClient(config).from('system_settings')
    .select('setting_value').eq('setting_key', 'sports_day_plan').maybeSingle()
  if (error) throw createError({ statusCode: 502, statusMessage: 'Could not load sports plan' })
  return { plan: data?.setting_value?.visible === true ? data.setting_value : null }
})
