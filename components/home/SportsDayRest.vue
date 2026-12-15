<template>
  <section>
    <h3>運動會休息區座位表</h3>
    <div class="field">操場 · 座位面向此側 ↑</div>
    <div v-for="(row, index) in rows" :key="index" class="seat-row">
      <strong>{{ index < 2 ? '女生' : '男生' }}第 {{ index % 2 + 1 }} 排</strong>
      <span v-for="seat in row" :key="seat">{{ seat }}</span>
      <small v-if="!row.length">尚無座號</small>
    </div>
    <h3>場地圖</h3>
    <p v-if="editable">點選場地圖標記班級位置，儲存名單後一併更新。</p>
    <component :is="editable ? 'button' : 'div'" type="button" class="map" :aria-label="editable ? '標記班級位置' : undefined" @click="mark">
      <div class="diagram" aria-label="校慶場地配置示意圖">
        <div class="north"><span v-for="place in north" :key="place">{{ place }}</span></div>
        <div class="west"><span v-for="place in west" :key="place">{{ place }}</span></div>
        <div class="track"><span v-for="place in track" :key="place">{{ place }}</span></div>
        <div class="east">通道</div>
        <div class="south"><span v-for="place in south" :key="place">{{ place }}</span></div>
      </div>
      <span v-if="marker" class="pin" :style="{ left: marker.x + '%', top: marker.y + '%' }">班級</span>
    </component>
    <div v-if="editable">
      <label>水平位置（%） <input type="number" min="0" max="100" :value="marker?.x" @change="coordinate('x', $event.target.value)" /></label>
      <label>垂直位置（%） <input type="number" min="0" max="100" :value="marker?.y" @change="coordinate('y', $event.target.value)" /></label>
      <button v-if="marker" type="button" @click="$emit('update:marker', null)">清除標記</button>
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import { sportsSeatNumbers } from '../../app/utils/sportsDay.js'

const north = ['702', '703', '704', '水廊平台', '植栽', '705', '706', '707', '708', '709']
const west = ['802', '803', '804', '805', '806', '807', '通道']
const south = ['百米檢錄', '808', '809', '810', '新學樓', '701／801／901', '司令台', '通道', '902', '903', '904', '905', '906', '907']
const track = ['第三接力區', '第二接力區', '200／800 公尺起點', '鉛球場地', '趣味競賽場地', '搶道區', '100 公尺起點', '接力檢錄／第一接力區', '終點']
const props = defineProps({ boys: String, girls: String, marker: Object, editable: Boolean })
const emit = defineEmits(['update:marker'])
const rows = computed(() => [props.girls, props.boys].flatMap(value => {
  const seats = [...new Set(sportsSeatNumbers(value))].sort((a, b) => a - b)
  const half = Math.ceil(seats.length / 2)
  return [seats.slice(0, half), seats.slice(half)]
}))
function mark(event) {
  if (!props.editable || !event.detail) return
  const bounds = event.currentTarget.getBoundingClientRect()
  emit('update:marker', { x: 100 * (event.clientX - bounds.left) / bounds.width, y: 100 * (event.clientY - bounds.top) / bounds.height })
}
function coordinate(axis, value) {
  const position = { x: 50, y: 50, ...props.marker }
  position[axis] = Math.max(0, Math.min(100, Number(value)))
  emit('update:marker', position)
}
</script>

<style scoped>
.field { background: #166534; color: white; text-align: center; border: 4px double white; border-radius: 22px; padding: 18px; font-weight: bold; }
.seat-row { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; margin: 10px 0; }
.seat-row strong { min-width: 100px; }
.seat-row span { display: grid; place-items: center; min-width: 38px; min-height: 44px; padding: 0 5px; font-size: 1.35rem; font-weight: bold; background: #dbeafe; border-radius: 8px; }
.seat-row:nth-of-type(2) span, .seat-row:nth-of-type(3) span { background: #fce7f3; }
.map { position: relative; display: block; container-type: inline-size; width: 100%; max-width: 960px; aspect-ratio: 1344 / 864; padding: 0 !important; border: 0 !important; margin: 0 !important; background: #eff6ff; }
.diagram { display: grid; position: absolute; inset: 4%; grid-template: 15% 1fr 17% / 9% 1fr 8%; gap: 2px; pointer-events: none; font-size: clamp(7px, 2cqw, 16px); text-align: center; }
.north, .south { grid-column: 1 / -1; display: flex; }
.west { display: grid; }
.diagram span, .east { display: grid; place-items: center; flex: 1; min-width: 0; border: 1px solid #93c5fd; background: #dbeafe; overflow-wrap: anywhere; }
.track { margin: 2%; display: grid; grid-template-columns: repeat(3, 1fr); padding: 5%; gap: 2px; border: 6px double #c2410c; border-radius: 42%; background: #dcfce7; }
.track span { border: 0; background: transparent; }
.pin { position: absolute; transform: translate(-50%, -50%); background: #be123c; color: white; border: 2px solid white; border-radius: 10px; padding: 3px 6px; font-weight: 700; pointer-events: none; }
</style>
