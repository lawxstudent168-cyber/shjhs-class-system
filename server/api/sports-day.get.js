import { sportsDatabase, sportsDatabaseError } from '../utils/sportsDatabase.js'

export default defineEventHandler(async event => {
  setResponseHeader(event, 'Cache-Control', 'no-store')
  const db = await sportsDatabase(event)
  const { data, error } = await db.from('system_settings')
    .select('setting_value').eq('setting_key', 'sports_day_plan').maybeSingle()
  if (error) sportsDatabaseError(error, 'load')
  return { showHygieneButton: data?.setting_value?.showHygieneButton, plan: data?.setting_value?.visible === true ? data.setting_value : null }
})
