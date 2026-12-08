<script setup>
import { computed } from 'vue'
import { CloudRain, Snowflake, Sun, CarFront, Route } from '@lucide/vue'
import { getRoadWarning } from '../utils/travelSafety'

const props = defineProps({
  weather: Object,
  activeHour: {
    type: Object,
    default: null
  }
})
const emit = defineEmits(['active-hour'])

const allHours = computed(() => props.weather?.hourly || [])
const selectedTime = computed(() => props.activeHour?.time || props.weather?.plannedTime)
const hours = computed(() => {
  if (!allHours.value.length) return []
  const anchorIndex = selectedTime.value
    ? allHours.value.findIndex(hour => hour.time === selectedTime.value)
    : allHours.value.reduce((closest, hour, index) => {
      const distance = Math.abs(new Date(hour.time).getTime() - Date.now())
      return distance < closest.distance ? { index, distance } : closest
    }, { index: 0, distance: Infinity }).index
  const anchor = anchorIndex >= 0 ? anchorIndex : 0
  const start = Math.max(0, Math.min(anchor - 5, allHours.value.length - 12))
  return allHours.value.slice(start, start + 12)
})
const activeIndex = computed(() => {
  if (!selectedTime.value) return 0
  const index = hours.value.findIndex(hour => hour.time === selectedTime.value)
  return index >= 0 ? index : 0
})

const active = computed(() => props.activeHour || hours.value[activeIndex.value] || props.weather)
const road = computed(() => getRoadWarning({
  temp: active.value.temp,
  feelsLike: active.value.feelsLike,
  isRaining: /yağmur|çise|fırtına/i.test(active.value.condition || ''),
  isSnowing: /kar/i.test(active.value.condition || ''),
  windSpeed: active.value.windSpeed
}))

const conditionIcon = hour => {
  const condition = hour.condition || ''
  if (/yağmur|çise|fırtına/i.test(condition)) return CloudRain
  if (/kar/i.test(condition)) return Snowflake
  if (/açık/i.test(condition)) return Sun
  return Route
}

const hourLabel = time => time ? time.slice(11, 16) : 'Şimdi'
</script>

<template>
  <section class="road-panel" :class="road.risk">
    <header>
      <div>
        <p class="kicker">Saatlik yol ritmi</p>
        <h2>{{ hourLabel(active.time) }} · {{ road.risk === 'high' ? 'Dikkatli sürüş' : 'Normal yol koşulu' }}</h2>
      </div>
      <span class="road-status">{{ active.precipitationProbability ?? 0 }}% yağış</span>
    </header>

    <div class="road-layout">
      <div class="hour-timeline" :class="{ rain: /yağmur|çise/i.test(active.condition || ''), snow: /kar/i.test(active.condition || ''), fog: /sis/i.test(active.condition || '') }">
        <button
          v-for="(hour, index) in hours"
          :key="hour.time"
          type="button"
          class="timeline-stop"
          :class="{ active: index === activeIndex }"
          :aria-label="`${hourLabel(hour.time)}: ${Math.round(hour.temp)} derece, ${hour.condition}`"
          :aria-pressed="hour.time === active.time"
          @click="emit('active-hour', hour)"
        >
          <span class="timeline-time">{{ hourLabel(hour.time) }}</span>
          <span class="timeline-icon"><component :is="conditionIcon(hour)" :size="14" /></span>
          <strong>{{ Math.round(hour.temp) }}°</strong>
        </button>
        <div class="vehicle" :style="{ top: `${10 + activeIndex * (80 / Math.max(hours.length - 1, 1))}%` }">
          <CarFront :size="19" />
        </div>
      </div>

      <div class="road-summary">
        <div class="temperature"><strong>{{ Math.round(active.temp) }}°</strong><span>Hissedilen {{ Math.round(active.feelsLike ?? active.temp) }}°</span></div>
        <p>{{ road.message }}</p>
        <div class="road-metrics">
          <span>Rüzgar <strong>{{ Math.round(active.windSpeed ?? weather.windSpeed ?? 0) }} km/sa</strong></span>
          <span>UV <strong>{{ active.uvIndex ?? weather.uvIndex ?? 0 }}</strong></span>
          <span>Nem <strong>{{ active.humidity ?? weather.humidity ?? 0 }}%</strong></span>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.road-panel { min-height:579px;height:100%;border:1px solid #e1e6e3;border-radius:16px;background:#fff;padding:18px 20px;overflow:hidden; }
.road-panel header { display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:12px; }
.kicker { color:#68766f;font-size:.72rem;text-transform:uppercase;letter-spacing:.08em;margin-bottom:3px; }
.road-panel h2 { font-size:1rem;color:#26352e; }
.road-status { border-radius:999px;background:#edf3f0;color:#33745b;padding:7px 9px;font-size:.72rem;white-space:nowrap; }
.road-layout { display:grid;grid-template-columns:minmax(150px,.42fr) minmax(170px,.58fr);gap:18px;min-height:320px; }
.hour-timeline { position:relative;display:flex;flex-direction:column;justify-content:space-between;height:320px;padding:8px 50px 8px 8px;border-left:1px solid #dde5e0; }
.hour-timeline.rain,.hour-timeline.snow,.hour-timeline.fog { border-left:2px dashed #91a49a; }
.timeline-stop { position:relative;z-index:3;width:100%;height:22px;display:grid;grid-template-columns:48px 28px 1fr;align-items:center;gap:5px;border:0;border-radius:8px;background:transparent;color:#68766f;text-align:left;cursor:pointer;padding:0 4px; }
.timeline-time { font-size:.66rem;font-variant-numeric:tabular-nums; }
.timeline-icon { width:20px;height:20px;display:grid;place-items:center;border-radius:6px;background:transparent;color:#7b887f; }
.timeline-stop strong { font-size:.72rem;color:#68766f;text-align:right; }
.timeline-stop.active { background:#26352e;color:#fff; }
.timeline-stop.active .timeline-icon { background:#dfe9e3;color:#26352e; }
.timeline-stop.active strong { color:#fff; }
.vehicle { position:absolute;right:7px;z-index:5;width:34px;height:34px;transform:translateY(-50%) rotate(-3deg);border-radius:50%;background:#26352e;color:#fff;display:grid;place-items:center;box-shadow:0 5px 12px rgba(38,53,46,.14);transition:top .55s cubic-bezier(.2,.8,.2,1); }
.road-summary { align-self:center; }
.temperature { display:flex;align-items:baseline;justify-content:space-between;border-bottom:1px solid #edf0ee;padding-bottom:10px; }
.temperature strong { font-family:'Roboto Slab',Georgia,serif;font-size:3.2rem;color:#26352e; }
.temperature span { color:#68766f;font-size:.78rem; }
.road-summary>p { min-height:54px;margin:14px 0;color:#68766f;font-size:.86rem;line-height:1.55; }
.road-metrics { display:grid;gap:7px; }
.road-metrics span { display:flex;justify-content:space-between;border-radius:9px;background:#f8faf9;padding:8px 9px;color:#829087;font-size:.72rem; }
.road-metrics strong { color:#26352e; }
.road-summary { padding:4px 0; }
.road-panel.medium .road-status { background:#fff3d6;color:#9a6810; }
.road-panel.high .road-status { background:#fde9e5;color:#9a3b2d; }
@media(max-width:860px){ .road-panel{height:auto;min-height:524px} }
@media(max-width:640px){ .road-layout{grid-template-columns:92px 1fr}.timeline-stop{width:82px}.timeline-time{width:38px}.road-summary>p{min-height:72px}.vehicle{width:40px;height:40px} }
</style>
