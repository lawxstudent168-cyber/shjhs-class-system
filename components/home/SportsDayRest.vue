<template>
  <section>
    <h3>運動會休息區座位表</h3>
    <div v-for="(row, index) in rows" :key="index" class="seat-row">
      <strong>{{ index < 2 ? '男生' : '女生' }}第 {{ index % 2 + 1 }} 排</strong>
      <span v-for="seat in row" :key="seat">{{ seat }}</span>
      <small v-if="!row.length">尚無座號</small>
    </div>
    <h3>場地圖</h3>
    <p v-if="editable">點選場地圖標記班級位置，儲存名單後一併更新。</p>
    <component :is="editable ? 'button' : 'div'" type="button" class="map" :aria-label="editable ? '標記班級位置' : undefined" @click="mark">
      <img src="/sports-day-map.png" alt="運動會場地配置圖">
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

const props = defineProps({ boys: String, girls: String, marker: Object, editable: Boolean })
const emit = defineEmits(['update:marker'])
const rows = computed(() => [props.boys, props.girls].flatMap(value => {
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
.seat-row { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; margin: 8px 0; }
.seat-row span { padding: 4px 9px; background: #ccfbf1; border-radius: 5px; }
.map { position: relative; display: block; container-type: inline-size; width: 100%; max-width: 960px; aspect-ratio: 1344 / 864; overflow: hidden; padding: 0; border: 0; margin: 0; background: #f1f5f9; }
.map img { position: absolute; width: calc(100cqw * 864 / 1344); max-width: none; height: auto; left: 50%; top: 50%; transform: translate(-50%, -50%) rotate(-90deg); pointer-events: none; }
.pin { position: absolute; transform: translate(-50%, -50%); background: #be123c; color: white; border: 2px solid white; border-radius: 10px; padding: 3px 6px; font-weight: 700; pointer-events: none; }
</style>
