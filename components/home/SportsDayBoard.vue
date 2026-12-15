<template>
  <section v-if="plan" class="sports-board">
    <h2>{{ plan.title ?? '運動會名單' }}</h2>
    <p v-if="plan.intro" class="intro">{{ plan.intro }}</p>
    <p v-if="plan.date">{{ plan.date }}</p>
    <div class="scroll">
      <table>
        <thead><tr><th>項目</th><th>男生</th><th>女生</th><th>男生候補</th><th>女生候補</th></tr></thead>
        <tbody><tr v-for="(row, index) in plan.events" :key="index"><td v-for="(cell, column) in row" :key="column">{{ cell || '—' }}</td></tr></tbody>
      </table>
    </div>
    <h3>各座號參賽次數</h3>
    <p class="counts"><span v-for="seat in countSeats" :key="seat">{{ seat }} 號 · {{ counts.get(seat) || 0 }} 次</span></p>
    <p>優先搬餐座號{{ unassigned }}</p>
    <h3>午餐搬餐組</h3>
    <div class="scroll">
      <table>
        <thead><tr><th v-for="job in jobs" :key="job">{{ job }}</th></tr></thead>
        <tbody><tr><td v-for="(seats, index) in plan.lunch" :key="index">{{ seats || '—' }}</td></tr></tbody>
      </table>
    </div>
    <template v-if="plan.extraJobs?.length">
      <h3>運動會當天的額外工作</h3>
      <div class="scroll"><table>
        <thead><tr><th v-for="(job, index) in plan.extraJobs" :key="index">{{ job[0] }}</th></tr></thead>
        <tbody><tr><td v-for="(job, index) in plan.extraJobs" :key="index">{{ job[1] }}</td></tr></tbody>
      </table></div>
    </template>
    <SportsDayRest :boys="plan.boys" :girls="plan.girls" :marker="plan.marker" :seat-rows="plan.seatRows" :map-labels="plan.mapLabels" />
  </section>
</template>

<script setup>
import { computed } from 'vue'
import SportsDayRest from './SportsDayRest.vue'
import { sportsSeatNumbers, sportsLunchExcluded, sportsEntryCounts } from '../../app/utils/sportsDay.js'

const jobs = ['飯盒', '大菜盒 A', '大菜盒 B', '小菜盒', '湯桶', '水／飲料／候補']
const props = defineProps({ plan: { type: Object, required: true } })
const counts = computed(() => sportsEntryCounts(props.plan.events))
const countSeats = computed(() => [...new Set([...sportsSeatNumbers(props.plan.roster), ...counts.value.keys()])].sort((a, b) => a - b))
const unassigned = computed(() => {
  const participants = sportsLunchExcluded(props.plan.events)
  const available = [...new Set(sportsSeatNumbers(props.plan.roster))].filter(seat => !participants.has(seat)).sort((a, b) => a - b)
  return available.join('、') || (props.plan.roster ? '無' : '尚未設定全班座號')
})
</script>

<style scoped>
.counts { display: flex; flex-wrap: wrap; gap: 8px; }
.counts span { padding: 6px 10px; border: 1px solid #d7dee5; border-radius: 6px; }
.sports-board { margin-top: 20px; padding: 20px; border: 1px solid #cbd5e1; border-radius: 10px; background: white; color: #172b27; }
.intro { white-space: pre-wrap; }
.scroll { overflow-x: auto; }
table { width: 100%; border-collapse: collapse; }
th, td { padding: 8px; border: 1px solid #cbd5e1; text-align: center; }
th { background: #f5f0e8; }
</style>
