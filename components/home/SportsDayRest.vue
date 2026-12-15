<template>
  <section>
    <h3>運動會休息區座位表</h3>
    <div class="field">操場 · 座位面向此側 ↑</div>
    <div v-for="(row, index) in rows" :key="index" class="seat-row" :data-seat-row="index" :class="{ 'drop-row': drag?.destination === index }">
      <strong>{{ index < 2 ? '女生' : '男生' }}第 {{ index % 2 + 1 }} 排</strong>
      <template v-if="editable">
        <div v-for="(seat, column) in row" :key="column" class="seat-editor" :data-seat-column="column">
          <button type="button" class="drag-seat" aria-label="拖曳座位" @pointerdown.prevent="startDrag($event, index, column)" @pointermove="trackDrag" @pointerup="finishDrag" @pointercancel="drag = null">⠿</button>
          <input :value="seat" :aria-label="'座位 ' + (column + 1)" maxlength="80" @input="changeSeat(index, column, $event.target.value)" />
          <div>
            <button type="button" :disabled="column === 0" @click="move(index, column, index, column - 1)" aria-label="左移">←</button>
            <button type="button" :disabled="column === row.length - 1" @click="move(index, column, index, column + 1)" aria-label="右移">→</button>
            <button type="button" :disabled="index === 0" @click="move(index, column, index - 1)" aria-label="移到前排">↑</button>
            <button type="button" :disabled="index === 3" @click="move(index, column, index + 1)" aria-label="移到後排">↓</button>
            <button type="button" @click="changeSeat(index, column, null)" aria-label="刪除座位">×</button>
          </div>
        </div>
        <button type="button" :disabled="row.length >= 40" @click="changeSeat(index, row.length, '')">新增座位</button>
      </template>
      <span v-else v-for="(seat, column) in row" :key="column">{{ seat }}</span>
      <small v-if="!row.length">尚無座號</small>
    </div>
    <h3>場地圖</h3>
    <p v-if="editable">點選場地圖標記班級位置，儲存名單後一併更新。</p>
    <component :is="editable ? 'button' : 'div'" type="button" class="map" :aria-label="editable ? '標記班級位置' : undefined" @click="mark">
      <div class="diagram" aria-label="校慶場地配置示意圖">
        <div class="north"><span v-for="index in 14" :key="index">{{ labels.north[index - 1] }}</span></div>
        <div class="west"><span v-for="(place, index) in labels.west" :key="index">{{ place }}</span></div>
        <div class="track"><span v-for="(place, index) in labels.track" :key="index">{{ place }}</span></div>
        <div class="east">{{ labels.east[0] }}</div>
        <div class="south"><span v-for="(place, index) in labels.south" :key="index">{{ place }}</span></div>
      </div>
      <span v-if="marker" class="pin" :style="{ left: marker.x + '%', top: marker.y + '%' }">班級</span>
    </component>
    <details v-if="editable">
      <summary>編輯場地圖文字</summary>
      <fieldset v-for="(group, key) in labels" :key="key">
        <legend>{{ areaNames[key] }}</legend>
        <label v-for="(text, index) in group" :key="index">{{ index + 1 }}
          <input :value="text" maxlength="80" @input="editLabel(key, index, $event.target.value)" />
        </label>
      </fieldset>
    </details>
    <div v-if="editable">
      <label>水平位置（%） <input type="number" min="0" max="100" :value="marker?.x" @change="coordinate('x', $event.target.value)" /></label>
      <label>垂直位置（%） <input type="number" min="0" max="100" :value="marker?.y" @change="coordinate('y', $event.target.value)" /></label>
      <button v-if="marker" type="button" @click="$emit('update:marker', null)">清除標記</button>
    </div>
  </section>
</template>

<script setup>
import { computed, ref } from 'vue'
import { sportsSeatNumbers } from '../../app/utils/sportsDay.js'

const north = ['702', '703', '704', '水廊平台', '植栽', '705', '706', '707', '708', '709', '', '', '', '']
const west = ['802', '803', '804', '805', '806', '807', '通道']
const south = ['百米檢錄', '808', '809', '810', '新學樓', '701／801／901', '通道', '司令台', '902', '903', '904', '905', '906', '907']
const track = ['第三接力區', '第二接力區', '200／800 公尺起點', '鉛球場地', '趣味競賽場地', '搶道區', '100 公尺起點', '接力檢錄／第一接力區', '終點']
const props = defineProps({ boys: String, girls: String, marker: Object, editable: Boolean, seatRows: Array, mapLabels: Object })
const emit = defineEmits(['update:marker', 'update:seatRows', 'update:mapLabels'])
const areaNames = { north: '上側', south: '下側', west: '左側', east: '右側', track: '操場' }
const labels = computed(() => props.mapLabels ?? { north, south, west, east: ['通道'], track })
function editLabel(key, index, value) {
  const group = [...labels.value[key]]
  group[index] = value
  emit('update:mapLabels', { ...labels.value, [key]: group })
}
function changeSeat(row, column, value) {
  const next = rows.value.map(seats => [...seats])
  next[row].splice(column, value === null || column < next[row].length ? 1 : 0, ...(value === null ? [] : [value]))
  emit('update:seatRows', next)
}
const drag = ref(null)
function startDrag(event, row, column) {
  if (event.button !== 0) return
  event.currentTarget.setPointerCapture(event.pointerId)
  drag.value = { row, column }
}
function trackDrag(event) {
  if (!drag.value) return
  const target = document.elementFromPoint(event.clientX, event.clientY)
  const row = target?.closest('[data-seat-row]')
  const card = target?.closest('[data-seat-column]')
  drag.value.destination = row ? Number(row.dataset.seatRow) : null
  drag.value.index = card ? Number(card.dataset.seatColumn) : undefined
}
function finishDrag(event) {
  trackDrag(event)
  const current = drag.value
  drag.value = null
  if (current?.destination == null) return
  move(current.row, current.column, current.destination, current.index)
}
function move(row, column, destination, index = rows.value[destination].length) {
  if (row !== destination && rows.value[destination].length >= 40) return
  const next = rows.value.map(seats => [...seats])
  const [seat] = next[row].splice(column, 1)
  next[destination].splice(index, 0, seat)
  emit('update:seatRows', next)
}
const rows = computed(() => props.seatRows ?? [props.girls, props.boys].flatMap(value => {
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
.field { background: #334155; color: white; text-align: center; border: 4px double white; border-radius: 22px; padding: 18px; font-weight: bold; }
.seat-row { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; margin: 10px 0; }
.seat-row strong { min-width: 100px; }
.seat-row span { display: grid; place-items: center; min-width: 38px; min-height: 44px; padding: 0 5px; font-size: 1.35rem; font-weight: bold; background: #e6e9ee; border-radius: 8px; }
.seat-row:nth-of-type(2) span, .seat-row:nth-of-type(3) span { background: #eee6da; }
.map { position: relative; display: block; container-type: inline-size; width: 100%; max-width: 960px; aspect-ratio: 1344 / 864; padding: 0 !important; border: 0 !important; margin: 0 !important; background: #eff6ff; }
.diagram { display: grid; position: absolute; inset: 4%; grid-template: 15% 1fr 17% / 9% 1fr 8%; gap: 2px; pointer-events: none; font-size: clamp(7px, 2cqw, 16px); text-align: center; }
.north, .south { grid-column: 1 / -1; display: flex; }
.west { display: grid; }
.diagram span, .east { display: grid; place-items: center; flex: 1; min-width: 0; border: 1px solid #a9b2bd; background: #e6e9ee; overflow-wrap: anywhere; }
.track { margin: 2%; display: grid; grid-template-columns: repeat(3, 1fr); padding: 5%; gap: 2px; border: 6px double #8e674b; border-radius: 42%; background: #e8ede7; }
.track span { border: 0; background: transparent; }
.north span, .south span { flex: 1 1 0; }
.seat-editor { padding: 6px; background: #f2eee7; border: 1px solid #ded7cc; border-radius: 6px; }
.drop-row { outline: 2px dashed #087e9c; outline-offset: 3px; }
.drag-seat { touch-action: none; cursor: grab; }
.drag-seat:active { cursor: grabbing; }
.seat-editor input { max-width: 100px; }
.seat-editor button { margin: 1px !important; padding: 4px !important; }
.pin { position: absolute; transform: translate(-50%, -50%); background: #be123c; color: white; border: 2px solid white; border-radius: 10px; padding: 3px 6px; font-weight: 700; pointer-events: none; }
</style>
