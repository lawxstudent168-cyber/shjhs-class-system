<template>
  <main class="sports">
    <NuxtLink to="/">← 返回首頁</NuxtLink>
    <header><h1>運動管理</h1></header>
    <form v-if="!unlocked" @submit.prevent="unlock">
      <label>導師動態密碼 <input v-model="password" type="password" inputmode="numeric" autocomplete="off" required /></label>
      <button :disabled="busy">進入</button>
      <p v-if="message" role="alert">{{ message }}</p>
    </form>
    <section v-else class="editor">
      <h2>運動會專區</h2>
      <p>名單依照片轉錄，座號可直接修改。趣味競賽男生候補欄被裁切，請核對原表後補填。大隊接力男生第三棒暫錄為 1 號，請確認。</p>
      <label class="publish"><input v-model="visible" type="checkbox" /> 儲存後顯示於首頁底部</label>
      <label>運動會日期 <input v-model="date" type="date" /></label>
      <label>全班座號 <input v-model="roster" placeholder="例如 1、2、3" /></label>
      <p v-if="!roster">請填入全班座號，才能計算未參賽名單。</p>
      <div class="table-scroll">
        <table>
          <thead><tr><th v-for="heading in headings" :key="heading">{{ heading }}</th><th class="actions">操作</th></tr></thead>
          <tbody><tr v-for="(row, index) in events" :key="index">
            <td v-for="(heading, column) in headings" :key="heading"><input v-model="row[column]" :aria-label="`${index + 1} ${heading}`" /></td>
            <td class="actions"><button @click="events.splice(index, 1)">移除</button></td>
          </tr></tbody>
        </table>
      </div>
      <button @click="events.push(['', '', '', '', ''])">新增項目</button>
      <p>正選參賽座號 {{ participantSeats.join('、') || '無' }}</p>
      <p v-if="rosterSeats.length">優先搬餐座號 <strong>{{ available.join('、') || '無' }}</strong></p>
      <p v-if="outsideRoster.length" role="alert">參賽名單中有不在全班名單的座號 {{ outsideRoster.join('、') }}</p>
      <h3>運動會當天午餐搬餐組</h3>
      <p>依照片的六項工作與 10 個人力位置優先安排未參賽者，可手動修改。只排除個人項目與大隊接力的正選，趣味競賽與候補仍可優先搬餐。</p>
      <button :disabled="!available.length" @click="suggest">依未參賽座號建議排班</button>
      <div class="table-scroll">
        <table class="lunch"><tbody>
          <tr><th rowspan="2">搬餐組</th><th v-for="job in jobs" :key="job[0]">{{ job[0] }}<br>{{ job[1] }}</th></tr>
          <tr><td v-for="(job, index) in jobs" :key="job[0]"><input v-model="lunch[index]" :aria-label="job[0]" placeholder="座號" /></td></tr>
        </tbody></table>
      </div>
      <p v-if="lunchParticipants.length">已排入搬餐的個人項目或接力正選 {{ lunchParticipants.join('、') }}</p>
      <div class="rest-inputs">
        <label>男生座號 <input v-model="boys" placeholder="例如 1、2、3" /></label>
        <label>女生座號 <input v-model="girls" placeholder="例如 15、16、17" /></label>
      </div>
      <p v-if="unseated.length" role="status">尚未排入休息區的座號：{{ unseated.join('、') }}。請補入男生或女生座號欄。</p>
      <SportsDayRest :boys="boys" :girls="girls" v-model:marker="marker" editable />
      <button class="primary" :disabled="busy" @click="save">儲存名單</button>
      <button @click="print">列印名單</button>
      <p role="status">{{ message }}</p>
    </section>
  </main>
</template>

<script setup>
import { computed, ref } from 'vue'
import SportsDayRest from '../../components/home/SportsDayRest.vue'
import { sportsSeatNumbers as seatNumbers, sportsLunchExcluded } from '../utils/sportsDay.js'

const supabase = useSupabaseClient()
const password = ref('')
const unlocked = ref(false)
const visible = ref(false)
const boys = ref('')
const girls = ref('')
const marker = ref(null)
let teacherPassword = ''
const busy = ref(false)
const message = ref('')
const date = ref('')
const roster = ref('')
const events = ref([])
const lunch = ref(Array(6).fill(''))
const key = 'sports-day-plan-v1'
const headings = ['項目', '男生', '女生', '男生候補', '女生候補']
const jobs = [['飯盒', '3-1'], ['大菜盒 A', '3-3'], ['大菜盒 B', '3-3'], ['小菜盒', '3-4'], ['湯桶', '3-2'], ['水／飲料／候補', '3-5']]
const sorted = numbers => [...new Set(numbers)].sort((a, b) => a - b)
const rosterSeats = computed(() => sorted(seatNumbers(roster.value)))
const unseated = computed(() => {
  const seated = new Set([...seatNumbers(boys.value), ...seatNumbers(girls.value)])
  return rosterSeats.value.filter(seat => !seated.has(seat))
})
const participantSeats = computed(() => sorted(events.value.flatMap(row => row.slice(1, 3).flatMap(seatNumbers))))
const excluded = computed(() => sportsLunchExcluded(events.value))
const available = computed(() => rosterSeats.value.filter(seat => !excluded.value.has(seat)))
const outsideRoster = computed(() => rosterSeats.value.length ? participantSeats.value.filter(seat => !rosterSeats.value.includes(seat)) : [])
const lunchParticipants = computed(() => sorted(lunch.value.flatMap(seatNumbers)).filter(seat => excluded.value.has(seat)))

async function unlock() {
  busy.value = true
  message.value = ''
  try {
    const result = await $fetch('/api/sports-day', { method: 'POST', body: { password: password.value } })
    teacherPassword = password.value
    events.value = result.defaults
    let saved = result.plan
    if (!saved) {
      try { saved = JSON.parse(localStorage.getItem(key) || 'null') } catch { /* A fresh plan remains available. */ }
    }
    visible.value = saved?.visible === true
    boys.value = saved?.boys ?? sorted(events.value.flatMap(row => [row[1], row[3]].flatMap(seatNumbers))).join('、')
    girls.value = saved?.girls ?? sorted(events.value.flatMap(row => [row[2], row[4]].flatMap(seatNumbers))).join('、')
    marker.value = saved?.marker ?? null
    if (saved) {
      date.value = saved.date || ''
      roster.value = saved.roster || ''
      if (Array.isArray(saved.events)) events.value = saved.events
      if (Array.isArray(saved.lunch)) lunch.value = saved.lunch
    }
    unlocked.value = true
    if (!saved) {
      const { data } = await supabase.from('students').select('seat_number')
      if (!roster.value && data) roster.value = sorted(data.flatMap(student => seatNumbers(student.seat_number))).join('、')
    }
  } catch (error) {
    message.value = error.statusCode === 401 ? '密碼錯誤，請重新輸入。' : '目前無法驗證，請稍後再試。'
  } finally {
    busy.value = false
    password.value = ''
  }
}

function suggest() {
  if (lunch.value.some(Boolean) && !window.confirm('以建議名單覆蓋目前搬餐安排？')) return
  const groups = jobs.map(() => [])
  const slots = [0, 1, 2, 3, 4, 5, 0, 1, 2, 4]
  available.value.slice(0, slots.length).forEach((seat, index) => groups[slots[index]].push(seat))
  lunch.value = groups.map(group => group.join('、'))
}

async function save() {
  busy.value = true
  try {
    await $fetch('/api/sports-day', { method: 'POST', body: { password: teacherPassword,
      plan: { date: date.value, roster: roster.value, events: events.value, lunch: lunch.value, visible: visible.value, boys: boys.value, girls: girls.value, marker: marker.value }
    } })
    message.value = '名單已儲存至資料庫。'
  } catch (error) {
    if (error.statusCode === 401) {
      const renewed = window.prompt('日期已變更，請輸入今日導師動態密碼，再按儲存。')
      if (renewed) teacherPassword = renewed
    }
    message.value = '儲存失敗，編輯內容仍保留。'
  } finally {
    busy.value = false
  }
}
const print = () => window.print()
</script>

<style scoped>
.sports header { padding: 16px 22px; margin: 12px 0; background: #0f766e; color: white; border-radius: 10px; }
.sports h1 { margin: 0; text-align: center; }
.sports form { max-width: 420px; margin: 20px auto; text-align: center; display: grid; gap: 8px; }
.sports form label { display: grid; margin: 0; }
.sports form input { min-width: 0; width: 100%; box-sizing: border-box; }
@media (max-width: 600px) { .sports { padding: 12px !important; } .editor { padding: 12px !important; } .rest-inputs input { width: 100%; box-sizing: border-box; } }
.editor, .sports form { padding: 20px; background: white; border: 1px solid #cbd5e1; border-radius: 10px; box-shadow: 0 3px 12px #0f172a12; }
.sports th { background: #f0fdfa; }
.sports .primary { background: #0f766e; color: white; font-weight: 700; }
.sports .publish { padding: 8px; background: #f0fdfa; border-radius: 6px; }
.sports { max-width: 1120px; margin: auto; padding: 24px; color: #172b27; }
.sports label { display: inline-flex; gap: 8px; align-items: center; margin: 8px 16px 8px 0; flex-wrap: wrap; }
.sports input, .sports button { padding: 8px; border: 1px solid #879e98; border-radius: 6px; font: inherit; }
.sports button { background: #e5f4ee; cursor: pointer; margin: 4px; }
.sports button:disabled { opacity: .55; cursor: default; }
.table-scroll { overflow-x: auto; margin: 12px 0; }
table { width: 100%; border-collapse: collapse; background: white; }
th, td { border: 1px solid #6c817a; padding: 8px; text-align: center; }
td input { width: 100%; min-width: 90px; box-sizing: border-box; }
.lunch input { text-align: center; font-size: 1.2rem; font-weight: 700; }
@media print { .sports button, .sports > a, .sports .actions { display: none; } .sports input { border: 0; } }
</style>
