<template>
  <main class="sports" :class="{ locked: !unlocked }">
    <button v-if="unlocked" type="button" :disabled="busy" @click="logout">登出</button>
    <header v-if="unlocked"><h1>運動管理</h1></header>
    <form v-if="!unlocked" @submit.prevent="unlock">
      <h1>班級運動管理系統</h1>
      <p class="login-note">此區域僅限導師進入</p>
      <label>請輸入導師動態密碼 <input v-model="password" type="password" inputmode="numeric" autocomplete="off" required /></label>
      <button :disabled="busy">解鎖進入</button>
      <NuxtLink to="/">← 返回首頁</NuxtLink>
      <p v-if="message" role="alert">{{ message }}</p>
    </form>
    <section v-else class="editor">
      <div class="toolbar">
        <button class="primary" :disabled="busy" @click="save">儲存名單</button>
        <button @click="print">列印名單</button>
      </div>
      <label>專區標題 <input v-model="title" maxlength="100" /></label>
      <label>上方說明 <textarea v-model="intro" maxlength="3000" rows="3"></textarea></label>
      <nav class="sports-tabs" aria-label="運動管理分頁">
        <button v-for="(label, key) in tabs" :key="key" type="button" :aria-pressed="tab === key" @click="tab = key">{{ label }}</button>
      </nav>
      <label class="publish"><input v-model="showHygieneButton" type="checkbox" /> 首頁顯示「衛生管理」按鈕</label>
      <label class="publish"><input v-model="visible" type="checkbox" /> 首頁顯示「顯示運動會細節」按鈕</label>
      <label>運動會日期 <input v-model="date" type="date" /></label>
      <label>全班座號 <input v-model="roster" placeholder="例如 1、2、3" /></label>
      <div :class="{ inactive: tab !== 'events' }">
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
      </div>
      <div :class="{ inactive: tab !== 'jobs' }">
      <h3>各座號參賽次數</h3>
      <p>每項個人賽與大隊接力各算一次，候補與趣味競賽不計。</p>
      <div class="counts"><span v-for="seat in countSeats" :key="seat">{{ seat }} 號 · <strong>{{ entryCounts.get(seat) || 0 }} 次</strong></span></div>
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
      <h3>運動會當天的額外工作</h3>
      <div v-if="extraJobs.length" class="table-scroll"><table class="lunch">
        <thead><tr><th v-for="(job, index) in extraJobs" :key="index"><input v-model="job[0]" :aria-label="'工作名稱 ' + (index + 1)" placeholder="工作名稱" /><button @click="extraJobs.splice(index, 1)">移除</button></th></tr></thead>
        <tbody><tr><td v-for="(job, index) in extraJobs" :key="index"><input v-model="job[1]" :aria-label="'工作內容 ' + (index + 1)" placeholder="座號或工作內容" /></td></tr></tbody>
      </table></div>
      <button :disabled="extraJobs.length >= 20" @click="extraJobs.push(['', ''])">新增額外工作</button>
      </div>
      <div :class="{ inactive: tab !== 'rest' }">
      <div class="rest-inputs">
        <label>男生座號 <input v-model="boys" placeholder="例如 1、2、3" /></label>
        <label>女生座號 <input v-model="girls" placeholder="例如 15、16、17" /></label>
      </div>
      <p v-if="unseated.length" role="status">尚未排入休息區的座號：{{ unseated.join('、') }}。請補入男生或女生座號欄。</p>
      <button v-if="seatRows" @click="seatRows = null">依男女座號重新排座</button>
      <SportsDayRest :boys="boys" :girls="girls" v-model:marker="marker" v-model:seat-rows="seatRows" v-model:map-labels="mapLabels" editable />
      </div>
      <p role="status">{{ message }}</p>
    </section>
  </main>
</template>

<script setup>
import { computed, ref } from 'vue'
import SportsDayRest from '../../components/home/SportsDayRest.vue'
import { sportsSeatNumbers as seatNumbers, sportsLunchExcluded, sportsEntryCounts } from '../utils/sportsDay.js'

const supabase = useSupabaseClient()
const password = ref('')
const unlocked = ref(false)
const title = ref('運動會專區')
const intro = ref('')
const extraJobs = ref([])
const tabs = { events: '參賽名單', jobs: '搬餐與額外工作', rest: '休息區與場地圖' }
const tab = ref('events')
const visible = ref(false)
const showHygieneButton = ref(true)
const boys = ref('')
const girls = ref('')
const marker = ref(null)
const seatRows = ref(null)
const mapLabels = ref(null)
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
const entryCounts = computed(() => sportsEntryCounts(events.value))
const countSeats = computed(() => sorted([...rosterSeats.value, ...entryCounts.value.keys()]))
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
    showHygieneButton.value = result.plan?.showHygieneButton ?? result.defaultHygieneButton
    boys.value = saved?.boys ?? sorted(events.value.flatMap(row => [row[1], row[3]].flatMap(seatNumbers))).join('、')
    girls.value = saved?.girls ?? sorted(events.value.flatMap(row => [row[2], row[4]].flatMap(seatNumbers))).join('、')
    marker.value = saved?.marker ?? null
    seatRows.value = saved?.seatRows ?? null
    mapLabels.value = saved?.mapLabels ?? null
    if (saved) {
      title.value = saved.title ?? '運動會專區'
      intro.value = saved.intro ?? ''
      extraJobs.value = saved.extraJobs ?? []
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
      plan: { title: title.value, intro: intro.value, extraJobs: extraJobs.value, date: date.value, roster: roster.value, events: events.value, lunch: lunch.value, visible: visible.value, showHygieneButton: showHygieneButton.value, boys: boys.value, girls: girls.value, marker: marker.value, seatRows: seatRows.value, mapLabels: mapLabels.value }
    } })
    message.value = '名單已儲存至資料庫。'
  } catch (error) {
    if (error.statusCode === 401) {
      const renewed = window.prompt('日期已變更，請輸入今日導師動態密碼，再按儲存。')
      if (renewed) teacherPassword = renewed
    }
    message.value = error.data?.statusMessage === 'Sports database configuration required' ? '儲存失敗：伺服器缺少可寫入本班資料庫的金鑰。' : (error.data?.statusMessage === 'Invalid seat or map labels' ? '座位或地圖文字格式有誤，請確認字數。' : '資料庫未確認儲存。請保留此頁並重試。')
  } finally {
    busy.value = false
  }
}
function logout() {
  teacherPassword = ''
  password.value = ''
  message.value = ''
  tab.value = 'events'
  unlocked.value = false
}
const print = () => window.print()
</script>

<style scoped>
.sports.locked { max-width: none; min-height: 90svh; display: grid; place-items: center; background: #f4f6f8; }
.sports.locked form { width: min(100%, 480px); max-width: none; box-sizing: border-box; padding: clamp(22px, 6vw, 40px); gap: 16px; background: white; }
.sports.locked form h1 { font-size: clamp(1.35rem, 5vw, 1.7rem); }
.sports.locked form label { text-align: left; gap: 6px; }
.sports.locked form button { background: #087e9c; color: white; min-height: 44px; margin: 0; font-weight: bold; }
.login-note { color: #64748b; margin: 0; }
.counts { display: flex; flex-wrap: wrap; gap: 8px; }
.counts span { border: 1px solid #d7dee5; padding: 6px 10px; border-radius: 6px; }

.toolbar { display: flex; justify-content: flex-end; gap: 8px; flex-wrap: wrap; }
.sports-tabs { display: flex; flex-wrap: wrap; gap: 8px; border-bottom: 2px solid #ddd5c9; padding-bottom: 8px; }
.sports-tabs button[aria-pressed="true"] { background: #3e516a; color: white; }
.sports textarea { max-width: 100%; box-sizing: border-box; font: inherit; }
@media screen { .inactive { display: none; } }
@media print { .sports-tabs { display: none; } }
.sports { background: #f8f6f1; }
.sports header { padding: 16px 22px; margin: 12px 0; background: #26364a; color: white; border-radius: 10px; }
.sports h1 { margin: 0; text-align: center; }
.sports form { max-width: 420px; margin: 20px auto; text-align: center; display: grid; gap: 8px; }
.sports form label { display: grid; margin: 0; }
.sports form input { min-width: 0; width: 100%; box-sizing: border-box; }
@media (max-width: 600px) { .sports { padding: 12px !important; } .editor { padding: 12px !important; } .rest-inputs input { width: 100%; box-sizing: border-box; } }
.editor, .sports form { padding: 20px; background: white; border: 1px solid #cbd5e1; border-radius: 10px; box-shadow: 0 3px 12px #0f172a12; }
.sports th { background: #f5f0e8; }
.sports .primary { background: #26364a; color: white; font-weight: 700; }
.sports .publish { padding: 8px; background: #f5f0e8; border-radius: 6px; }
.sports { max-width: 1120px; margin: auto; padding: 24px; color: #293546; }
.sports label { display: inline-flex; gap: 8px; align-items: center; margin: 8px 16px 8px 0; flex-wrap: wrap; }
.sports input, .sports button { padding: 8px; border: 1px solid #879e98; border-radius: 6px; font: inherit; }
.sports button { background: #ebe6dd; cursor: pointer; margin: 4px; }
.sports button:disabled { opacity: .55; cursor: default; }
.table-scroll { overflow-x: auto; margin: 12px 0; }
table { width: 100%; border-collapse: collapse; background: white; }
th, td { border: 1px solid #6c817a; padding: 8px; text-align: center; }
td input { width: 100%; min-width: 90px; box-sizing: border-box; }
.lunch input { text-align: center; font-size: 1.2rem; font-weight: 700; }
@media print { .sports button, .sports > a, .sports .actions { display: none; } .sports input { border: 0; } }
</style>
