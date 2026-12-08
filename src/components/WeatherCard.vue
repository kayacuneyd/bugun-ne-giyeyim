<script setup>
import { computed, ref, watch } from 'vue'
import { MapPin } from '@lucide/vue'
import CharacterStage from './CharacterStage.vue'
import { resolveOutfit } from '../utils/outfitResolver'

const props = defineProps({
  weather: Object,
  characterGender: {
    type: String,
    default: 'female'
  },
  activity: {
    type: String,
    default: 'daily'
  },
  activeHour: {
    type: Object,
    default: null
  }
})
const emit = defineEmits(['active-hour', 'activity'])
const activity = ref(props.activity)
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
  const index = hours.value.findIndex(hour => hour.time === selectedTime.value)
  return index >= 0 ? index : 0
})
const activeHour = computed(() => props.activeHour || hours.value[activeIndex.value] || {
  time: 'Şimdi',
  temp: props.weather?.temp,
  feelsLike: props.weather?.feelsLike,
  humidity: props.weather?.humidity,
  windSpeed: props.weather?.windSpeed,
  uvIndex: props.weather?.uvIndex,
  precipitationProbability: props.weather?.precipitationProbability,
  condition: props.weather?.description
})

const hourLabel = time => time === 'Şimdi' ? time : time.slice(11, 16)

const outfit = computed(() => {
  const resolved = resolveOutfit(activeHour.value, activity.value === 'beach' ? 'beach' : 'city', activity.value)
  return {
    outer: resolved.level,
    label: `${resolved.top} · ${resolved.bottom} · ${resolved.footwear}`,
    color: resolved.outerColor
  }
})

const weatherIcon = computed(() => {
  const condition = activeHour.value.condition || ''
  if (/yağmur|çise/i.test(condition)) return '☂'
  if (/kar/i.test(condition)) return '❄'
  if (/sis/i.test(condition)) return '≋'
  if (/açık/i.test(condition)) return '☀'
  return '☁'
})

const dayPlan = computed(() => {
  const selectedDay = activeHour.value.time?.slice(0, 10)
  const findHour = hour => allHours.value.find(item =>
    item.time?.slice(0, 10) === selectedDay &&
    item.time?.slice(11, 13) === String(hour).padStart(2, '0')
  )
  return [
    { label: 'Sabah', hour: findHour(9) },
    { label: 'Öğle', hour: findHour(13) },
    { label: 'Akşam', hour: findHour(18) }
  ].filter(item => item.hour)
})

watch(activity, value => emit('activity', value))
watch(() => props.activity, value => {
  activity.value = value || 'daily'
})
</script>

<template>
  <section class="weather-card">
    <header class="card-header">
      <div>
        <p class="kicker">Saatlik kıyafet planı</p>
        <h2><MapPin :size="18" /> {{ weather.city }}</h2>
      </div>
      <span class="selected-plan-chip">{{ hourLabel(activeHour.time) }} · {{ Math.round(activeHour.temp) }}°</span>
    </header>

    <div class="activity-switch" aria-label="Aktivite seçimi">
      <label for="activity-mode">Plan</label>
      <select id="activity-mode" v-model="activity">
        <option value="daily">Gündelik</option>
        <option value="work">İş / okul</option>
        <option value="sport">Spor</option>
        <option value="walk">Şehir gezisi</option>
        <option value="night">Akşam dışarı</option>
        <option value="beach">Sahil / yüzme</option>
      </select>
    </div>

    <div class="showcase-layout">
      <div class="hour-ring" aria-label="Saatlik hava tahmini">
        <div class="ring-guide"></div>
        <div
          v-for="(hour, index) in hours"
          :key="hour.time"
          class="hour-node"
          :style="{ '--angle': `${index * (360 / hours.length)}deg` }"
        >
          <button
            type="button"
            :class="{ active: activeIndex === index }"
            :aria-label="`${hourLabel(hour.time)} saatinde ${hour.temp} derece`"
            :aria-pressed="activeHour.time === hour.time"
            @click="emit('active-hour', hour)"
          >
            <small>{{ hourLabel(hour.time) }}</small>
            <strong>{{ Math.round(hour.temp) }}°</strong>
            <span>{{ hour.precipitationProbability }}%</span>
          </button>
        </div>

        <div class="avatar-stage" :class="characterGender">
          <div class="weather-halo">{{ weatherIcon }}</div>
          <CharacterStage
            :weather="activeHour"
            :options="{ gender: characterGender, beachMode: activity === 'beach' }"
          />
        </div>
      </div>

      <div class="active-summary">
        <div class="active-time">
          <span>{{ hourLabel(activeHour.time) }}</span>
          <strong>{{ Math.round(activeHour.temp) }}°</strong>
        </div>
        <p class="active-condition">{{ activeHour.condition || weather.description }}</p>
        <p class="outfit-label">{{ outfit.label }}</p>

        <div v-if="dayPlan.length" class="day-plan" aria-label="Günün ana saatleri">
          <span v-for="item in dayPlan" :key="item.label">
            <small>{{ item.label }}</small>
            <strong>{{ hourLabel(item.hour.time) }}</strong>
            <em>{{ Math.round(item.hour.temp) }}°</em>
          </span>
        </div>

        <div class="weather-metrics">
          <div><span>Hissedilen</span><strong>{{ Math.round(activeHour.feelsLike ?? activeHour.temp) }}°</strong></div>
          <div><span>Nem</span><strong>{{ activeHour.humidity ?? weather.humidity }}%</strong></div>
          <div><span>Rüzgar</span><strong>{{ Math.round(activeHour.windSpeed ?? weather.windSpeed) }}</strong><small>km/sa</small></div>
          <div><span>UV</span><strong>{{ activeHour.uvIndex ?? weather.uvIndex ?? 0 }}</strong></div>
          <div><span>Yağış</span><strong>%{{ activeHour.precipitationProbability ?? 0 }}</strong></div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.weather-card { min-height:579px;height:100%;border:1px solid #e1e6e3;border-radius:18px;background:#fff;padding:22px;box-shadow:0 10px 30px rgba(31,42,36,.04); }
.card-header { display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:12px; }
.kicker { color:#33745b;font-size:.72rem;text-transform:uppercase;letter-spacing:.08em;margin-bottom:4px; }
.card-header h2 { display:flex;align-items:center;gap:7px;font-size:1.12rem;color:#26352e; }
.selected-plan-chip { min-height:32px;display:inline-flex;align-items:center;border:1px solid #dfe5e2;border-radius:999px;background:#f8faf9;color:#68766f;padding:0 10px;font-size:.72rem;font-variant-numeric:tabular-nums;white-space:nowrap; }
.activity-switch { display:inline-flex;align-items:center;gap:7px;margin-bottom:8px;padding:3px 7px 3px 10px;border:1px solid #dde4e0;border-radius:999px;background:#f8faf9; }
.activity-switch label { color:#68766f;font-size:.72rem; }
.activity-switch select { height:32px;border:0;background:transparent;color:#26352e;font-size:.72rem;font-weight:700;outline:none;cursor:pointer; }
.showcase-layout { display:grid;grid-template-columns:minmax(360px,.58fr) minmax(230px,.42fr);align-items:center;gap:16px;min-height:430px; }
.hour-ring { height:420px;position:relative;border-radius:50%;isolation:isolate; }
.ring-guide { position:absolute;width:310px;height:310px;left:50%;top:50%;transform:translate(-50%,-50%);border:1px dashed #cbd6d0;border-radius:50%;background:radial-gradient(circle,#edf5f0 0 24%,#f8faf9 25% 54%,transparent 55%); }
.hour-node { --radius:158px;position:absolute;left:50%;top:50%;width:68px;height:48px;margin:-24px 0 0 -34px;transform:rotate(var(--angle)) translate(var(--radius)) rotate(calc(-1 * var(--angle)));z-index:3; }
.hour-node button { width:68px;height:48px;border:1px solid #e1e6e3;border-radius:10px;background:#fff;display:grid;grid-template-columns:1fr auto;align-items:center;padding:5px 7px;color:#68766f;cursor:pointer;box-shadow:0 3px 10px rgba(38,53,46,.04);transition:.18s ease; }
.hour-node button small { grid-column:1/-1;font-size:.64rem;line-height:1;text-align:left; }
.hour-node button strong { font-size:.86rem;color:#26352e; }
.hour-node button span { font-size:.62rem;color:#33745b; }
.hour-node button.active { border-color:#2D3A34;background:#2D3A34;transform:scale(1.08);box-shadow:0 8px 20px rgba(45,58,52,.22); }
.hour-node button.active small,.hour-node button.active strong,.hour-node button.active span { color:#fff; }
.avatar-stage { position:absolute;width:180px;height:250px;left:50%;top:50%;transform:translate(-50%,-50%);z-index:2; }
.avatar-svg { position:absolute;inset:0;width:180px;height:250px;z-index:2;filter:drop-shadow(0 12px 14px rgba(38,53,46,.12)); }
.weather-halo { position:absolute;left:50%;top:-20px;transform:translateX(-50%);width:54px;height:54px;border-radius:50%;display:grid;place-items:center;background:#edf3f0;color:#33745b;font-size:1.45rem;box-shadow:0 0 0 10px rgba(237,243,240,.55); }
.avatar-head { position:absolute;left:50%;top:58px;width:58px;height:66px;border-radius:44% 44% 48% 48%;transform:translateX(-50%);background:#d9ad86;z-index:3; }
.avatar-hair { position:absolute;left:50%;top:48px;width:68px;height:44px;border-radius:38px 38px 16px 16px;transform:translateX(-50%);background:#30261f;z-index:4; }
.avatar-stage.female .avatar-hair { height:72px;width:76px;border-radius:38px 38px 26px 26px; }
.avatar-neck { position:absolute;left:50%;top:118px;width:20px;height:20px;transform:translateX(-50%);background:#d9ad86;z-index:2; }
.avatar-torso { position:absolute;left:50%;top:132px;width:92px;height:82px;transform:translateX(-50%);border-radius:24px 24px 12px 12px;z-index:3;transition:.28s ease;box-shadow:inset 0 -12px 20px rgba(0,0,0,.06); }
.coat-line { position:absolute;left:50%;top:8px;width:2px;height:66px;background:rgba(255,255,255,.7); }
.avatar-bottom { position:absolute;left:50%;top:210px;width:78px;height:36px;transform:translateX(-50%);border-radius:8px;background:#35423b;z-index:2; }
.avatar-shoes { position:absolute;left:50%;top:242px;width:92px;height:12px;transform:translateX(-50%);border-radius:8px 8px 5px 5px;background:#26352e; }
.active-summary { border-left:1px solid #edf0ee;padding-left:18px; }
.active-time { display:flex;align-items:flex-end;justify-content:space-between;border-bottom:1px solid #edf0ee;padding-bottom:10px; }
.active-time span { color:#68766f;font-size:.86rem; }
.active-time strong { color:#26352e;font-family:'Roboto Slab',Georgia,serif;font-size:3.2rem;line-height:1; }
.active-condition { color:#33745b;font-weight:700;margin:12px 0 5px; }
.outfit-label { min-height:42px;color:#68766f;font-size:.82rem;line-height:1.45; }
.weather-metrics { display:grid;grid-template-columns:repeat(2,1fr);gap:7px;margin-top:12px; }
.weather-metrics div { min-height:68px;border:1px solid #edf0ee;border-radius:11px;background:#f8faf9;display:flex;flex-direction:column;justify-content:center;padding:8px; }
.weather-metrics div:last-child { grid-column:1/-1; }
.weather-metrics span { color:#829087;font-size:.68rem;margin-bottom:3px; }
.weather-metrics strong { color:#26352e;font-size:1.05rem; }
.day-plan { display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin-top:8px; }
.day-plan span { min-height:54px;border:1px solid #edf0ee;border-radius:9px;background:#fbfcfb;padding:6px;display:flex;flex-direction:column; }
.day-plan small { color:#829087;font-size:.62rem; }
.day-plan strong { color:#68766f;font-size:.72rem;margin:2px 0; }
.day-plan em { color:#26352e;font-size:.9rem;font-style:normal;font-weight:800; }
.weather-metrics small { color:#829087;font-size:.62rem; }
@media(max-width:860px){ .showcase-layout{grid-template-columns:1fr}.hour-ring{height:390px}.ring-guide{width:280px;height:280px}.hour-node{--radius:140px}.active-summary{border-left:0;border-top:1px solid #edf0ee;padding:16px 0 0}.weather-metrics{grid-template-columns:repeat(3,1fr)}.weather-metrics div:last-child{grid-column:auto} }
@media(max-width:860px){ .weather-card{height:auto;min-height:0} }
@media(max-width:640px){ .weather-card{padding:16px}.hour-ring{height:350px}.ring-guide{width:230px;height:230px}.hour-node{--radius:115px;width:58px;height:44px;margin:-22px 0 0 -29px}.hour-node button{width:58px;height:44px}.avatar-stage{transform:translate(-50%,-50%) scale(.78)}.weather-metrics{grid-template-columns:repeat(2,1fr)} }
</style>
