import test from 'node:test'
import assert from 'node:assert/strict'
import { analogClockThemes, formatHomeDate, isAnalogClockTheme, isSpecialMarqueeActive, taiwanMinuteStamp, validTaiwanDateTime, clampFontSize } from '../app/utils/homeDisplaySettings.js'

test('thirty analog faces are independently selectable without replacing digital themes', () => {
  assert.equal(analogClockThemes.length, 30)
  assert.equal(new Set(analogClockThemes.map(theme => theme.id)).size, 30)
  assert.ok(analogClockThemes.every(theme => isAnalogClockTheme(theme.id)))
  assert.equal(isAnalogClockTheme('classic'), false)
})

test('Chinese and English dates follow Taiwan date across UTC midnight', () => {
  const now = Date.parse('2026-12-10T17:30:00Z')
  assert.equal(formatHomeDate(now, 'zh'), '2026年12月11日 星期五')
  assert.match(formatHomeDate(now, 'en'), /December 11, 2026/)
  assert.equal(taiwanMinuteStamp(now), '2026-12-11T01:30')
})

test('special marquee appears only within a valid Taiwan time range', () => {
  const settings = { isVisible: true, text: '段考提醒', startAt: '2026-12-11T07:30', endAt: '2026-12-11T08:00' }
  assert.equal(isSpecialMarqueeActive(settings, Date.parse('2026-12-10T23:29:00Z')), false)
  assert.equal(isSpecialMarqueeActive(settings, Date.parse('2026-12-10T23:30:00Z')), true)
  assert.equal(isSpecialMarqueeActive(settings, Date.parse('2026-12-11T00:00:00Z')), false)
  assert.equal(isSpecialMarqueeActive({ ...settings, isVisible: false }, Date.parse('2026-12-10T23:40:00Z')), false)
  assert.equal(validTaiwanDateTime('2026-02-29T10:00'), false)
  assert.equal(clampFontSize(100, 18, 12, 40), 40)
})
