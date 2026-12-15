import { sportsDatabase, sportsDatabaseError } from '../utils/sportsDatabase.js'
import { taiwanDateISO } from '../../app/utils/examSchedule.js'

export default defineEventHandler(async event => {
  const { password, plan } = (await readBody(event)) || {}
  const date = taiwanDateISO()
  if (password !== `${date.slice(2).replaceAll('-', '')}59`) {
    throw createError({ statusCode: 401, statusMessage: 'Invalid teacher password' })
  }
  setResponseHeader(event, 'Cache-Control', 'no-store')
  const db = await sportsDatabase(event, { write: plan !== undefined })
  if (plan !== undefined) {
    const rowsValid = Array.isArray(plan?.events) && plan.events.length <= 100 && plan.events.every(row => Array.isArray(row) && row.length === 5 && row.every(shortText))
    if (!rowsValid || !shortText(plan.roster) || !shortText(plan.date) || typeof plan.visible !== 'boolean' ||
        !Array.isArray(plan.lunch) || plan.lunch.length !== 6 || !plan.lunch.every(shortText)) {
      throw createError({ statusCode: 400, statusMessage: 'Invalid sports plan' })
    }
    const { events, roster, date, visible, lunch, boys = '', girls = '', marker = null, title = '運動會專區', intro = '', extraJobs = [], seatRows = null, mapLabels = null, showHygieneButton } = plan
    if (typeof title !== 'string' || title.length > 100 || typeof intro !== 'string' || intro.length > 3000 ||
        !Array.isArray(extraJobs) || extraJobs.length > 20 ||
        !extraJobs.every(row => Array.isArray(row) && row.length === 2 && row.every(shortText))) {
      throw createError({ statusCode: 400, statusMessage: 'Invalid sports details' })
    }
    if (showHygieneButton !== undefined && typeof showHygieneButton !== 'boolean') throw createError({ statusCode: 400, statusMessage: 'Invalid homepage setting' })
    const validText = value => typeof value === 'string' && value.length <= 80
    const validSeats = seatRows === null || (Array.isArray(seatRows) && seatRows.length === 4 &&
      seatRows.every(row => Array.isArray(row) && row.length <= 40 && row.every(validText)))
    const sizes = { north: 14, south: 14, west: 7, east: 1, track: 9 }
    const validLabels = mapLabels === null || Object.entries(sizes).every(([key, size]) =>
      Array.isArray(mapLabels?.[key]) && mapLabels[key].length === size && mapLabels[key].every(validText))
    if (!validSeats || !validLabels) throw createError({ statusCode: 400, statusMessage: 'Invalid seat or map labels' })
    const validMarker = marker === null || [marker?.x, marker?.y].every(value => Number.isFinite(value) && value >= 0 && value <= 100)
    if (!shortText(boys) || !shortText(girls) || !validMarker) {
      throw createError({ statusCode: 400, statusMessage: 'Invalid rest area' })
    }
    const { error } = await db.from('system_settings').upsert({
      setting_key: 'sports_day_plan', setting_value: { events, roster, date, visible, lunch, boys, girls, marker, title, intro, extraJobs, showHygieneButton, seatRows, mapLabels: mapLabels && Object.fromEntries(Object.keys(sizes).map(key => [key, mapLabels[key]])) }
    }, { onConflict: 'setting_key' })
    if (error) sportsDatabaseError(error, 'save')
    return { saved: true }
  }
  const { data, error } = await db.from('system_settings').select('setting_value').eq('setting_key', 'sports_day_plan').maybeSingle()
  if (error) sportsDatabaseError(error, 'load')
  const { data: buttonSettings } = await db.from('system_settings').select('setting_value').eq('setting_key', 'index_button_settings').maybeSingle()
  return { defaultHygieneButton: buttonSettings?.setting_value?.hygiene !== false, plan: data?.setting_value ?? null, defaults: [
    ['100 公尺', '6', '21', '', ''],
    ['200 公尺', '1', '18、16', '', ''],
    ['800 公尺', '5', '26', '', ''],
    ['跳遠', '8', '17、15', '', ''],
    ['鉛球', '11', '24', '', ''],
    ['大隊接力', '6、12、1、5、14、11、8、9、10', '17、26、15、18、24、21、20', '13、7', '22、16、19'],
    ['趣味競賽', '2、3、4、13、7、5、1、9、14、10', '23、25、22、16、19、15、20、24、17、26', '', '18']
  ] }
})

const shortText = value => typeof value === 'string' && value.length <= 500
