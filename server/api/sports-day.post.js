import { taiwanDateISO } from '../../app/utils/examSchedule.js'

export default defineEventHandler(async event => {
  const { password } = (await readBody(event)) || {}
  const date = taiwanDateISO()
  if (password !== `${date.slice(2).replaceAll('-', '')}59`) {
    throw createError({ statusCode: 401, statusMessage: 'Invalid teacher password' })
  }
  setResponseHeader(event, 'Cache-Control', 'no-store')
  return [
    ['100 公尺', '6', '21', '', ''],
    ['200 公尺', '1', '18、16', '', ''],
    ['800 公尺', '5', '26', '', ''],
    ['跳遠', '8', '17、15', '', ''],
    ['鉛球', '11', '24', '', ''],
    ['大隊接力', '6、12、1、5、14、11、8、9、10', '17、26、15、18、24、21、20', '13、7', '22、16、19'],
    ['趣味競賽', '2、3、4、13、7、5、1、9、14、10', '23、25、22、16、19、15、20、24、17、26', '', '18']
  ]
})
