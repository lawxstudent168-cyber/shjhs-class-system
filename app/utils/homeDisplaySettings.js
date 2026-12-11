export const analogClockThemes = [
  ['classic', '經典羅馬'], ['swiss', '瑞士白盤'], ['railway', '車站時鐘'],
  ['marine', '海軍藍'], ['vintage', '復古奶油'], ['wood', '木質暖色'],
  ['brass', '黃銅工藝'], ['gold', '典雅金'], ['silver', '銀色金屬'],
  ['black', '曜石黑'], ['white', '極簡白'], ['chalk', '黑板粉筆'],
  ['pastel', '粉彩夢幻'], ['neon', '霓虹夜色'], ['cyber', '賽博科技'],
  ['glass', '透明玻璃'], ['paper', '紙張手繪'], ['floral', '花卉春日'],
  ['rainbow', '彩虹圓環'], ['space', '宇宙星空'], ['sun', '日光橘'],
  ['moon', '月光銀藍'], ['ocean', '海洋波紋'], ['forest', '森林綠'],
  ['cherry', '櫻花粉'], ['carnival', '嘉年華'], ['minimal', '無刻度極簡'],
  ['industrial', '工業齒輪'], ['compass', '指南針'], ['night', '午夜靜謐']
].map(([id, label]) => ({ id: `analog-${id}`, label }))

export function isAnalogClockTheme(theme) {
  return analogClockThemes.some(item => item.id === theme)
}

export function formatHomeDate(now, language = 'zh') {
  const date = new Date(now)
  if (!Number.isFinite(date.getTime())) return ''
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Taipei', year: 'numeric', month: 'numeric', day: 'numeric', weekday: 'long'
  }).formatToParts(date)
  const part = type => parts.find(item => item.type === type)?.value || ''
  if (language === 'en') {
    return new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Taipei', year: 'numeric', month: 'long', day: 'numeric', weekday: 'long'
    }).format(date)
  }
  const weekdays = { Sunday: '星期日', Monday: '星期一', Tuesday: '星期二', Wednesday: '星期三', Thursday: '星期四', Friday: '星期五', Saturday: '星期六' }
  return `${part('year')}年${part('month')}月${part('day')}日 ${weekdays[part('weekday')]}`
}

export function taiwanMinuteStamp(now) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Taipei', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  }).formatToParts(new Date(now))
  const part = type => parts.find(item => item.type === type)?.value || ''
  return `${part('year')}-${part('month')}-${part('day')}T${part('hour')}:${part('minute')}`
}

export function validTaiwanDateTime(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d$/.test(value)) return false
  const [date, time] = value.split('T')
  const parsed = new Date(`${date}T${time}:00Z`)
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 16) === value
}

export function isSpecialMarqueeActive(settings, now) {
  return Boolean(settings?.isVisible && String(settings?.text || '').trim() && validTaiwanDateTime(settings?.startAt) && validTaiwanDateTime(settings?.endAt)
    && settings.startAt < settings.endAt && taiwanMinuteStamp(now) >= settings.startAt && taiwanMinuteStamp(now) < settings.endAt)
}

export function clampFontSize(value, fallback = 16, min = 10, max = 60) {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? Math.min(max, Math.max(min, parsed)) : fallback
}
