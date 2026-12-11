<template>
  <div class="analog-face" :class="theme" :style="{ '--dial-size': `${diameter}px`, '--user-accent': color }" role="img" :aria-label="`台灣時間 ${time}`">
    <span v-for="tick in 60" :key="`tick-${tick}`" class="minute-tick" :class="{ major: tick % 5 === 0 }" :style="{ transform: `rotate(${tick * 6}deg)` }" />
    <span v-for="number in 12" :key="`number-${number}`" class="hour-number" :style="numberPosition(number)">{{ theme === 'analog-classic' ? romanNumbers[number - 1] : number }}</span>
    <span class="clock-hand hour-hand" :style="{ transform: `translateX(-50%) rotate(${angles.hour}deg)` }" />
    <span class="clock-hand minute-hand" :style="{ transform: `translateX(-50%) rotate(${angles.minute}deg)` }" />
    <span class="clock-hand second-hand" :style="{ transform: `translateX(-50%) rotate(${angles.second}deg)` }" />
    <span class="clock-pin" />
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { clampFontSize } from '../../app/utils/homeDisplaySettings.js'

const props = defineProps({
  theme: { type: String, default: 'analog-classic' },
  time: { type: String, default: '00:00:00' },
  size: { type: [Number, String], default: 200 },
  color: { type: String, default: '#dc2626' }
})

const diameter = computed(() => clampFontSize(props.size, 200, 120, 360))
const romanNumbers = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII']
const angles = computed(() => {
  const [hour = 0, minute = 0, second = 0] = String(props.time).split(':').map(Number)
  return { hour: (hour % 12) * 30 + minute * 0.5 + second / 120, minute: minute * 6 + second * 0.1, second: second * 6 }
})
const numberPosition = number => {
  const angle = number * Math.PI / 6
  return { left: `${50 + 39 * Math.sin(angle)}%`, top: `${50 - 39 * Math.cos(angle)}%` }
}
</script>

<style scoped>
.analog-face {
  --face: #fffdf7; --rim: #334155; --ink: #1e293b; --accent: var(--user-accent);
  position: relative; width: min(var(--dial-size), 88vw); aspect-ratio: 1; flex: none;
  border: 8px solid var(--rim); border-radius: 50%; box-sizing: border-box;
  background: var(--face); color: var(--ink);
  box-shadow: 0 8px 20px #0003, inset 0 0 0 3px #ffffffaa;
}
.minute-tick { position: absolute; inset: 4%; pointer-events: none; }
.minute-tick::before { content: ''; position: absolute; top: 0; left: 50%; width: 1px; height: 4%; background: var(--ink); opacity: .6; }
.minute-tick.major::before { width: 3px; height: 7%; opacity: 1; }
.hour-number { position: absolute; transform: translate(-50%, -50%); font-size: calc(var(--dial-size) * .075); font-weight: 800; line-height: 1; font-variant-numeric: tabular-nums; }
.clock-hand { position: absolute; left: 50%; bottom: 50%; border-radius: 100px; transform-origin: 50% 100%; box-shadow: 1px 1px 2px #0005; }
.hour-hand { width: 6px; height: 25%; background: var(--ink); }
.minute-hand { width: 4px; height: 35%; background: var(--ink); }
.second-hand { width: 2px; height: 39%; background: var(--user-accent); box-shadow: 0 0 0 1px var(--face), 1px 1px 2px #0005; }
.clock-pin { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); width: 12px; height: 12px; border-radius: 50%; background: var(--accent); border: 2px solid var(--ink); box-sizing: border-box; }
.analog-classic { --face:#fffdf7; --rim:#334155; --ink:#1e293b; --accent:#b45309; }
.analog-classic .hour-number { font-family:Georgia,serif; font-size:calc(var(--dial-size) * .065); }
.analog-swiss { --face:#fff; --rim:#e11d48; --ink:#111827; --accent:#e11d48; border-width: 5px; font-family: Arial,sans-serif; }
.analog-railway { --face:#f8fafc; --rim:#0f172a; --ink:#0f172a; --accent:#ef4444; border-width: 12px; }
.analog-railway .hour-number { font-family: monospace; }
.analog-marine { --face:#dbeafe; --rim:#1e3a8a; --ink:#172554; --accent:#f97316; border-style: double; border-width: 12px; }
.analog-vintage { --face:#fef3c7; --rim:#78350f; --ink:#713f12; --accent:#b45309; font-family: Georgia,serif; box-shadow: 0 8px 20px #78350f66,inset 0 0 20px #92400e33; }
.analog-wood { --face:#ffedd5; --rim:#78350f; --ink:#451a03; --accent:#ea580c; background-image:repeating-radial-gradient(circle,#78350f0c 0 5px,transparent 6px 11px); }
.analog-brass { --face:#fef9c3; --rim:#a16207; --ink:#713f12; --accent:#dc2626; border-style: ridge; border-width: 12px; }
.analog-gold { --face:#18181b; --rim:#ca8a04; --ink:#fef08a; --accent:#facc15; box-shadow:0 0 20px #eab30888,inset 0 0 12px #facc1566; }
.analog-silver { --face:#f1f5f9; --rim:#94a3b8; --ink:#334155; --accent:#0ea5e9; border-style: groove; border-width: 12px; }
.analog-black { --face:#09090b; --rim:#27272a; --ink:#fafafa; --accent:#ef4444; }
.analog-white { --face:#fff; --rim:#e5e7eb; --ink:#475569; --accent:#0f172a; border-width: 4px; box-shadow:0 4px 12px #0002; }
.analog-chalk { --face:#1f4d36; --rim:#8b5e3c; --ink:#f8fafc; --accent:#facc15; border-width: 14px; font-family:cursive; box-shadow:0 8px 20px #0005,inset 0 0 22px #0009; }
.analog-pastel { --face:#fce7f3; --rim:#c4b5fd; --ink:#7c3aed; --accent:#ec4899; background-image:linear-gradient(135deg,#fce7f3,#dbeafe); }
.analog-neon { --face:#0f172a; --rim:#06b6d4; --ink:#a5f3fc; --accent:#f472b6; box-shadow:0 0 20px #06b6d4,inset 0 0 16px #06b6d455; }
.analog-cyber { --face:#1e1b4b; --rim:#facc15; --ink:#67e8f9; --accent:#f43f5e; border-style:dashed; }
.analog-glass { --face:#ffffff99; --rim:#e2e8f0; --ink:#334155; --accent:#0ea5e9; backdrop-filter:blur(10px); box-shadow:0 8px 32px #64748b55,inset 0 0 20px #ffffffaa; }
.analog-paper { --face:#fffbeb; --rim:#a8a29e; --ink:#57534e; --accent:#e11d48; border-style:dotted; font-family:cursive; }
.analog-floral { --face:#fff1f2; --rim:#f9a8d4; --ink:#9d174d; --accent:#be185d; background-image:radial-gradient(#f9a8d455 2px,transparent 3px); background-size:18px 18px; }
.analog-rainbow { --face:#fff; --rim:#a855f7; --ink:#334155; --accent:#f43f5e; background-image:radial-gradient(circle at center,#fff 62%,#fecdd3 78%,#bfdbfe 90%); }
.analog-space { --face:#020617; --rim:#6366f1; --ink:#e0e7ff; --accent:#fbbf24; background-image:radial-gradient(#ffffff99 1px,transparent 2px); background-size:19px 23px; }
.analog-sun { --face:#fff7ed; --rim:#f97316; --ink:#9a3412; --accent:#eab308; box-shadow:0 0 24px #fb923c88; }
.analog-moon { --face:#1e293b; --rim:#94a3b8; --ink:#e2e8f0; --accent:#c4b5fd; background-image:radial-gradient(circle at 30% 25%,#e2e8f055,transparent 35%); }
.analog-ocean { --face:#ecfeff; --rim:#0891b2; --ink:#155e75; --accent:#f59e0b; background-image:repeating-radial-gradient(circle,#06b6d422 0 5px,transparent 6px 15px); }
.analog-forest { --face:#dcfce7; --rim:#166534; --ink:#14532d; --accent:#b45309; background-image:linear-gradient(135deg,#dcfce7,#bbf7d0); }
.analog-cherry { --face:#fff1f2; --rim:#fb7185; --ink:#9f1239; --accent:#e11d48; border-style:double; border-width:11px; }
.analog-carnival { --face:#fef9c3; --rim:#8b5cf6; --ink:#7c2d12; --accent:#f43f5e; border-style:dashed; background-image:conic-gradient(#fde68a,#fecdd3,#bfdbfe,#bbf7d0,#fde68a); }
.analog-minimal { --face:#fff; --rim:#fff; --ink:#0f172a; --accent:#0f172a; border-width:3px; box-shadow:0 2px 10px #0002; }
.analog-minimal .minute-tick,.analog-minimal .hour-number { display:none; }
.analog-industrial { --face:#374151; --rim:#111827; --ink:#e5e7eb; --accent:#f97316; border-style:ridge; border-width:16px; font-family:monospace; }
.analog-compass { --face:#fefce8; --rim:#854d0e; --ink:#713f12; --accent:#dc2626; border-style:double; border-width:14px; }
.analog-compass .hour-number { font-family:Georgia,serif; }
.analog-night { --face:#0f172a; --rim:#1e40af; --ink:#bfdbfe; --accent:#f8fafc; box-shadow:0 0 28px #1e40af88,inset 0 0 18px #3b82f655; }
@media (prefers-reduced-motion: reduce) { .analog-face { transition:none; } }
</style>
