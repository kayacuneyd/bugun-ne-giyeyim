<script setup>
import { computed, onMounted, ref, watch, nextTick } from 'vue'
import { CloudSun, Route, Shirt, Bell, Palmtree, AlertTriangle, Info } from '@lucide/vue'
import LocationInput from './components/LocationInput.vue'
import WeatherCard from './components/WeatherCard.vue'
import OutfitSuggestion from './components/OutfitSuggestion.vue'
import WardrobePanel from './components/WardrobePanel.vue'
import TravelPanel from './components/TravelPanel.vue'
import DestinationPanel from './components/DestinationPanel.vue'
import NewsletterPanel from './components/NewsletterPanel.vue'
import { useWeather } from './composables/useWeather'
import { initPreline } from './preline'

const props = defineProps({
  initialLocation: {
    type: [String, Object],
    default: null
  }
})

const { weatherData, loading, error, fetchWeather } = useWeather()
const showResult = ref(false)
const wardrobe = ref([])

try {
  const savedWardrobe = JSON.parse(localStorage.getItem('wardrobe') || '[]')
  wardrobe.value = Array.isArray(savedWardrobe) ? savedWardrobe : []
} catch {
  wardrobe.value = []
}

const geolocationSupported = typeof navigator !== 'undefined' && 'geolocation' in navigator

const handleLocationSubmit = async (location) => {
  showResult.value = false
  await fetchWeather(location)
  showResult.value = Boolean(weatherData.value)
}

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

const updateWardrobe = (items) => {
  wardrobe.value = items
  localStorage.setItem('wardrobe', JSON.stringify(items))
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
      <p class="date-label">{{ todayLabel }}</p>
    </header>

    <main class="page">
      <section class="search-panel" aria-label="Konum arama">
        <div>
          <p class="eyebrow">Günlük hazırlık</p>
          <h1>Hava durumuna göre ne giyeceksin?</h1>
        </div>
        <LocationInput @submit="handleLocationSubmit" @use-location="handleUseLocation" :loading="loading" />
      </section>

      <div v-if="error" class="error-message" role="alert">
        <AlertTriangle :size="18" />
        <span>{{ error }}</span>
      </div>

      <transition name="panel">
        <div v-if="showResult && weatherData" class="dashboard">
          <section class="weather-column" aria-label="Hava durumu">
            <WeatherCard :weather="weatherData" />
            <TravelPanel :weather="weatherData" />
            <DestinationPanel />
          </section>

          <aside class="outfit-column" aria-label="Kıyafet önerisi">
            <OutfitSuggestion :weather="weatherData" :wardrobe="wardrobe" />
            <WardrobePanel :model-value="wardrobe" @update:model-value="updateWardrobe" />
            <NewsletterPanel />
          </aside>
        </div>
      </transition>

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
  align-items: start;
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
