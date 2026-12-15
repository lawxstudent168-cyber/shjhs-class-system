<template>
  <main class="sports">
    <NuxtLink to="/">返回首頁</NuxtLink>
    <h1>運動相關</h1>
    <form v-if="!unlocked" @submit.prevent="unlock">
      <label>導師動態密碼 <input v-model="password" type="password" required /></label>
      <button :disabled="busy">進入</button>
      <p v-if="message" role="alert">{{ message }}</p>
    </form>
    <section v-else>
      <h2>運動會專區</h2>
      <p>名單依照片轉錄，座號可直接修改。趣味競賽男生候補欄被裁切，請核對原表後補填。大隊接力男生第三棒暫錄為 1 號，請確認。</p>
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
      <p>參賽座號（含候補） {{ participantSeats.join('、') || '無' }}</p>
      <p v-if="rosterSeats.length">未參賽座號（優先搬餐） <strong>{{ available.join('、') || '無' }}</strong></p>
      <p v-if="outsideRoster.length" role="alert">參賽名單中有不在全班名單的座號 {{ outsideRoster.join('、') }}</p>
      <h3>運動會當天午餐搬餐組</h3>
      <p>依照片的六項工作與 10 個人力位置優先安排未參賽者，可手動修改。候補算作參賽。</p>
      <button :disabled="!available.length" @click="suggest">依未參賽座號建議排班</button>
      <div class="table-scroll">
        <table class="lunch"><tbody>
          <tr><th rowspan="2">搬餐組</th><th v-for="job in jobs" :key="job[0]">{{ job[0] }}<br>{{ job[1] }}</th></tr>
          <tr><td v-for="(job, index) in jobs" :key="job[0]"><input v-model="lunch[index]" :aria-label="job[0]" placeholder="座號" /></td></tr>
        </tbody></table>
      </div>
      <p v-if="lunchParticipants.length">已排入搬餐的參賽者 {{ lunchParticipants.join('、') }}</p>
      <button @click="save">儲存名單到此瀏覽器</button>
      <button @click="print">列印名單</button>
      <p role="status">{{ message }}</p>
    </section>
  </main>
</template>

<script setup>
import { computed, ref } from 'vue'

const supabase = useSupabaseClient()
const password = ref('')
const unlocked = ref(false)
const busy = ref(false)
const message = ref('')
const date = ref('')
const roster = ref('')
const events = ref([])
const lunch = ref(Array(6).fill(''))
const key = 'sports-day-plan-v1'
const headings = ['項目', '男生', '女生', '男生候補', '女生候補']
const jobs = [['飯盒', '3-1'], ['大菜盒 A', '3-3'], ['大菜盒 B', '3-3'], ['小菜盒', '3-4'], ['湯桶', '3-2'], ['水／飲料／候補', '3-5']]
const seatNumbers = text => String(text ?? '').normalize('NFKC').split(/[、,，\s]+/)
  .filter(token => /^\d+號?$/.test(token)).map(token => parseInt(token, 10)).filter(number => number > 0)
const sorted = numbers => [...new Set(numbers)].sort((a, b) => a - b)
const rosterSeats = computed(() => sorted(seatNumbers(roster.value)))
const participantSeats = computed(() => sorted(events.value.flatMap(row => row.slice(1).flatMap(seatNumbers))))
const available = computed(() => rosterSeats.value.filter(seat => !participantSeats.value.includes(seat)))
const outsideRoster = computed(() => rosterSeats.value.length ? participantSeats.value.filter(seat => !rosterSeats.value.includes(seat)) : [])
const lunchParticipants = computed(() => sorted(lunch.value.flatMap(seatNumbers)).filter(seat => participantSeats.value.includes(seat)))

async function unlock() {
  busy.value = true
  message.value = ''
  try {
    events.value = await $fetch('/api/sports-day', { method: 'POST', body: { password: password.value } })
    let saved
    try { saved = JSON.parse(localStorage.getItem(key) || 'null') } catch { /* A fresh plan remains available. */ }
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

function save() {
  try {
    localStorage.setItem(key, JSON.stringify({ date: date.value, roster: roster.value, events: events.value, lunch: lunch.value }))
    message.value = '已儲存至此瀏覽器。'
  } catch { message.value = '無法儲存，請確認瀏覽器允許網站儲存資料。' }
}
const print = () => window.print()
</script>

<style scoped>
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
