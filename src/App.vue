<script setup>
import { computed, onMounted, ref, watch, nextTick } from 'vue'
import { CloudSun, Shirt, AlertTriangle, UserRound } from '@lucide/vue'
import LocationInput from './components/LocationInput.vue'
import WeatherCard from './components/WeatherCard.vue'
import TravelPanel from './components/TravelPanel.vue'
import DestinationPanel from './components/DestinationPanel.vue'
import ProfileModal from './components/ProfileModal.vue'
import { useWeather } from './composables/useWeather'
import { initPreline } from './preline'
import { getWeatherAtTime } from './services/weather'

const props = defineProps({
  initialLocation: {
    type: [String, Object],
    default: null
  }
})

const { weatherData, loading, error, fetchWeather } = useWeather()
const showResult = ref(false)
const profile = ref(null)
const profileOpen = ref(false)
const activeHourly = ref(null)
const planningTime = ref({ mode: 'now', dateTime: null })

try {
  const savedProfile = JSON.parse(localStorage.getItem('personalProfile') || 'null')
  if (savedProfile && savedProfile.name) profile.value = savedProfile
} catch {
  profile.value = null
}

const geolocationSupported = typeof navigator !== 'undefined' && 'geolocation' in navigator

const handleLocationSubmit = async (payload) => {
  showResult.value = false
  if (payload && typeof payload === 'object' && payload.city) {
    planningTime.value = payload.plan || { mode: 'now', dateTime: null }
    await fetchWeather(payload.city)
  } else {
    planningTime.value = { mode: 'now', dateTime: null }
    await fetchWeather(payload)
  }
  showResult.value = Boolean(weatherData.value)
}

const plannedWeather = computed(() => getWeatherAtTime(weatherData.value, planningTime.value))

const planningLabel = computed(() => {
  if (planningTime.value.mode === 'afternoon') return 'Bu öğleden sonra'
  if (planningTime.value.mode === 'evening') return 'Bu akşam'
  if (planningTime.value.mode === 'tomorrow-morning') return 'Yarın sabah'
  if (planningTime.value.mode === 'custom' && planningTime.value.dateTime) {
    return new Intl.DateTimeFormat('tr-TR', { weekday: 'short', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })
      .format(new Date(planningTime.value.dateTime))
  }
  return 'Şimdi'
})

const handleUseLocation = () => {
  if (!geolocationSupported) {
    error.value = 'Tarayıcınız konum özelliğini desteklemiyor.'
    return
  }
  navigator.geolocation.getCurrentPosition(
    position => handleLocationSubmit({
      lat: position.coords.latitude,
      lon: position.coords.longitude
    }),
    geoError => {
      error.value = geoError.code === 1
        ? 'Konum izni vermediniz. Şehir adıyla arama yapabilirsiniz.'
        : `Konum alınamadı: ${geoError.message}`
    },
    { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
  )
}

const tryAutoLocation = () => {
  if (!geolocationSupported) return
  navigator.geolocation.getCurrentPosition(
    position => handleLocationSubmit({
      lat: position.coords.latitude,
      lon: position.coords.longitude
    }),
    geoError => {
      error.value = geoError.code === 1
        ? 'Konum izni vermediniz. Şehir adıyla arama yapabilirsiniz.'
        : `Konum alınamadı: ${geoError.message}`
    }
  )
}

const saveProfile = payload => {
  profile.value = payload
  localStorage.setItem('personalProfile', JSON.stringify(payload))
  profileOpen.value = false
}

const todayLabel = computed(() => new Intl.DateTimeFormat('tr-TR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long'
}).format(new Date()))

watch(showResult, async value => {
  if (value) {
    await nextTick()
    initPreline()
  }
})

onMounted(() => {
  if (props.initialLocation) handleLocationSubmit(props.initialLocation)
  else tryAutoLocation()
})
</script>

<template>
  <div class="app-shell">
    <header class="topbar">
      <a class="brand" href="/bugun-ne-giyeyim/" aria-label="Bugün Ne Giyeyim ana sayfa">
        <span class="brand-mark"><CloudSun :size="21" /></span>
        <span>Bugün Ne Giyeyim?</span>
      </a>
      <div class="header-actions">
        <p class="date-label">{{ todayLabel }}</p>
        <button type="button" class="profile-button" @click="profileOpen = true">
          <UserRound :size="16" />
          <span class="profile-name">{{ profile?.name || 'Kişiselleştir' }}</span>
        </button>
      </div>
    </header>

    <main class="page">
      <section class="search-panel" aria-label="Konum arama">
        <div>
          <p class="eyebrow">Günlük hazırlık</p>
          <h1>Hava durumuna göre ne giyeceksin?</h1>
        </div>
        <LocationInput
          @submit="handleLocationSubmit"
          @use-location="handleUseLocation"
          @profile-save="saveProfile"
          :loading="loading"
          :profile="profile"
          :city-hint="weatherData?.city || ''"
        />
      </section>

      <div v-if="error" class="error-message" role="alert">
        <AlertTriangle :size="18" />
        <span>{{ error }}</span>
      </div>

      <transition name="panel">
        <div v-if="showResult && weatherData" class="dashboard">
          <section class="weather-column" aria-label="Hava durumu">
            <WeatherCard :weather="plannedWeather" :profile="profile" :active-hour="activeHourly" @active-hour="activeHourly = $event" @open-profile="profileOpen = true" />
          </section>
          <aside class="outfit-column" aria-label="Saatlik yol koşulu">
            <TravelPanel :weather="plannedWeather" :active-hour="activeHourly" @active-hour="activeHourly = $event" />
          </aside>
        </div>
      </transition>
      <DestinationPanel v-if="showResult && weatherData" :weather="plannedWeather" />

      <section v-if="!showResult && !loading" class="empty-state">
        <span class="empty-icon"><Shirt :size="28" /></span>
        <h2>Hazırsan başlayalım</h2>
        <p>Şehir adı gir veya konumunu paylaş; sana hava ve kıyafet önerisini hazırlayalım.</p>
      </section>
    </main>

    <footer class="footer">
      <span>Hava verisi: Open-Meteo</span>
      <span>Öneriler genel bilgilendirmedir.</span>
    </footer>
    <ProfileModal
      :open="profileOpen"
      :city="profile?.city || weatherData?.city || ''"
      @close="profileOpen = false"
      @save="saveProfile"
    />
  </div>
</template>

<style scoped>
.app-shell {
  min-height: 100vh;
  background: #f5f7f8;
  color: #16201c;
}

.topbar {
  height: 72px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  max-width: 1180px;
  margin: 0 auto;
  padding: 0 24px;
  border-bottom: 1px solid #e5e9e7;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  color: #16201c;
  text-decoration: none;
  font-weight: 760;
}

.brand-mark {
  width: 38px;
  height: 38px;
  display: grid;
  place-items: center;
  border: 1px solid #dfe5e2;
  border-radius: 12px;
  background: white;
  color: #33745b;
}

.date-label {
  color: #68766f;
  font-size: 0.88rem;
  text-transform: capitalize;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.profile-button {
  min-height: 38px;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  border: 1px solid #dfe5e2;
  border-radius: 999px;
  background: white;
  color: #68766f;
  padding: 0 11px;
  cursor: pointer;
  font-size: 0.78rem;
}

@media (max-width: 640px) {
  .profile-name {
    display: none;
  }

  .profile-button {
    width: 38px;
    min-width: 38px;
    padding: 0;
    justify-content: center;
  }
}

.page {
  max-width: 1180px;
  margin: 0 auto;
  padding: 38px 24px 64px;
}

.search-panel {
  max-width: 760px;
  margin: 0 auto 36px;
  display: grid;
  justify-items: center;
  text-align: center;
  gap: 22px;
}

.eyebrow {
  color: #33745b;
  font-size: 0.78rem;
  font-weight: 750;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  margin-bottom: 8px;
}

h1 {
  max-width: 620px;
  font-family: 'Aleo', Georgia, 'Times New Roman', serif;
  font-size: clamp(2rem, 4vw, 3.2rem);
  line-height: 1.04;
  letter-spacing: -0.04em;
  font-weight: 600;
}

.dashboard {
  display: grid;
  grid-template-columns: minmax(0, 1.18fr) minmax(320px, 0.82fr);
  gap: 20px;
  align-items: stretch;
  animation: dashboard-in 520ms cubic-bezier(.2,.8,.2,1) both;
}

@keyframes dashboard-in {
  from {
    opacity: 0;
    transform: translateY(18px) scale(0.992);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.weather-column,
.outfit-column {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.error-message {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 18px;
  padding: 12px 14px;
  border: 1px solid #efc9c2;
  border-radius: 10px;
  background: #fff7f5;
  color: #9a3b2d;
  font-size: 0.92rem;
}

.empty-state {
  min-height: 360px;
  display: grid;
  place-content: center;
  justify-items: center;
  text-align: center;
  border: 1px dashed #ccd5d0;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.66);
  color: #68766f;
  padding: 32px;
}

.empty-icon {
  width: 56px;
  height: 56px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: #edf3f0;
  color: #33745b;
  margin-bottom: 14px;
}

.empty-state h2 {
  color: #26352e;
  margin-bottom: 8px;
}

.footer {
  max-width: 1180px;
  margin: 0 auto;
  padding: 24px;
  display: flex;
  justify-content: space-between;
  color: #829087;
  font-size: 0.78rem;
  border-top: 1px solid #e5e9e7;
}

.panel-enter-active,
.panel-leave-active {
  transition: opacity 240ms ease, transform 240ms ease;
}

.panel-enter-from,
.panel-leave-to {
  opacity: 0;
  transform: translateY(8px);
}

@media (prefers-reduced-motion: reduce) {
  * {
    transition-duration: 0.01ms !important;
    animation-duration: 0.01ms !important;
  }
}

@media (max-width: 860px) {
  .topbar {
    height: 64px;
  }

  .date-label {
    display: none;
  }

  .search-panel,
  .dashboard {
    grid-template-columns: 1fr;
  }

  .search-panel {
    gap: 20px;
  }

  .page {
    padding-top: 28px;
  }

  .footer {
    flex-direction: column;
    gap: 6px;
  }
}
</style>
