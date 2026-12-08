<script setup>
import { computed, onMounted, onUnmounted, ref, watch, nextTick } from 'vue'
import { CloudSun, Shirt, AlertTriangle, UserRound, ChevronDown, Trash2, X, MapPin, Clock } from '@lucide/vue'
import LocationInput from './components/LocationInput.vue'
import WeatherCard from './components/WeatherCard.vue'
import OutfitSuggestion from './components/OutfitSuggestion.vue'
import WardrobeDrawer from './components/WardrobeDrawer.vue'
import TravelPanel from './components/TravelPanel.vue'
import DestinationPanel from './components/DestinationPanel.vue'
import ProfileModal from './components/ProfileModal.vue'
import { useWeather } from './composables/useWeather'
import { initPreline } from './preline'
import { getWeatherAtTime, getWeatherForHour } from './services/weather'
import { createOutfitFeedback, persistOutfitFeedback } from './utils/outfitFeedback'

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
const profileMenuOpen = ref(false)
const confirmDataDeletion = ref(false)
const profileMenuRoot = ref(null)
const activeHourly = ref(null)
const planningTime = ref({ mode: 'now', dateTime: null })
const characterGender = ref('female')
const activity = ref('daily')
const editingPlan = ref(false)
const wizardKey = ref(0)
const wardrobe = ref([])
const wardrobeOpen = ref(false)
const feedbackStatus = ref('')
const feedbackSession = ref(0)
const skipWardrobeStorage = ref(false)
const emptyPlan = () => ({
  name: '',
  surname: '',
  gender: 'female',
  city: '',
  activity: 'daily',
  plan: { mode: 'now', dateTime: null }
})
const currentPlan = ref(emptyPlan())

try {
  const savedProfile = JSON.parse(localStorage.getItem('personalProfile') || 'null')
  if (savedProfile && savedProfile.name) {
    profile.value = savedProfile
    characterGender.value = savedProfile.gender || characterGender.value
    activity.value = savedProfile.activity || activity.value
    planningTime.value = savedProfile.plan || planningTime.value
    currentPlan.value = {
      ...emptyPlan(),
      ...savedProfile,
      plan: savedProfile.plan || planningTime.value
    }
  }
} catch {
  profile.value = null
}

try {
  const savedWardrobe = JSON.parse(localStorage.getItem('personalWardrobe') || '[]')
  if (!Array.isArray(savedWardrobe) || savedWardrobe.some(item => typeof item !== 'string')) {
    throw new TypeError('Gardırop kaydı geçerli bir parça listesi değil.')
  }
  wardrobe.value = savedWardrobe
} catch (storageError) {
  error.value = `Gardırop kaydı okunamadı: ${storageError.message}`
}

watch(wardrobe, value => {
  if (skipWardrobeStorage.value) return
  try {
    localStorage.setItem('personalWardrobe', JSON.stringify(value))
    if (error.value?.startsWith('Gardırop kaydedilemedi:')) error.value = null
  } catch (storageError) {
    error.value = `Gardırop kaydedilemedi: ${storageError.message}`
  }
}, { deep: true })

const geolocationSupported = typeof navigator !== 'undefined' && 'geolocation' in navigator

const handleLocationSubmit = async (payload) => {
  showResult.value = false
  editingPlan.value = false
  activeHourly.value = null
  feedbackStatus.value = ''
  feedbackSession.value += 1
  const options = payload && typeof payload === 'object' && ('plan' in payload || 'gender' in payload || 'activity' in payload)
    ? payload
    : null
  if (options) {
    planningTime.value = options.plan || { mode: 'now', dateTime: null }
    characterGender.value = options.gender || profile.value?.gender || 'female'
    activity.value = options.activity || 'daily'
    currentPlan.value = {
      ...currentPlan.value,
      name: options.name ?? currentPlan.value.name,
      surname: options.surname ?? currentPlan.value.surname,
      gender: characterGender.value,
      city: options.city || currentPlan.value.city,
      activity: activity.value,
      plan: planningTime.value
    }
  } else {
    currentPlan.value = {
      ...currentPlan.value,
      city: typeof payload === 'string' ? payload : currentPlan.value.city
    }
  }
  const location = options?.location || options?.city || payload
  await fetchWeather(location)
  if (weatherData.value) {
    const planned = getWeatherAtTime(weatherData.value, planningTime.value)
    activeHourly.value = weatherData.value.hourly?.find(hour => hour.time === planned?.plannedTime) || null
    currentPlan.value = { ...currentPlan.value, city: options?.city || weatherData.value.city }
  }
  showResult.value = Boolean(weatherData.value)
}

const plannedWeather = computed(() => getWeatherAtTime(weatherData.value, planningTime.value))
const selectedWeather = computed(() => activeHourly.value
  ? getWeatherForHour(weatherData.value, activeHourly.value.time)
  : plannedWeather.value)
const profileDisplayName = computed(() => {
  const person = currentPlan.value.name || currentPlan.value.surname ? currentPlan.value : profile.value
  return [person?.name, person?.surname].filter(Boolean).join(' ')
})
const planCity = computed(() => currentPlan.value.city || weatherData.value?.city || profile.value?.city || 'Henüz şehir seçilmedi')
const planActivity = computed(() => ({
  daily: 'Gündelik',
  work: 'İş / okul',
  sport: 'Spor',
  walk: 'Şehir gezisi',
  night: 'Akşam dışarı',
  beach: 'Sahil / yüzme'
}[activity.value] || 'Gündelik'))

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
const planTimeLabel = computed(() => {
  const time = activeHourly.value?.time
  if (!time) return planningLabel.value
  const [date, clock] = time.split('T')
  const [year, month, day] = date.split('-').map(Number)
  const [hour, minute] = clock.split(':').map(Number)
  const formatted = new Intl.DateTimeFormat('tr-TR', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone: 'UTC'
  }).format(new Date(Date.UTC(year, month - 1, day, hour, minute)))
  const suffix = weatherData.value?.timezoneAbbreviation
  return `${formatted}${suffix ? ` · ${suffix}` : ''}`
})

const handleHourSelect = hour => {
  if (!hour?.time || !weatherData.value?.hourly) return
  activeHourly.value = weatherData.value.hourly.find(item => item.time === hour.time) || null
}

const handleActivityChange = value => {
  activity.value = value
  currentPlan.value = { ...currentPlan.value, activity: value }
}

const handleUseLocation = options => {
  if (!geolocationSupported) {
    error.value = 'Tarayıcınız konum özelliğini desteklemiyor.'
    return
  }
  navigator.geolocation.getCurrentPosition(
    position => handleLocationSubmit({
      ...options,
      location: {
        lat: position.coords.latitude,
        lon: position.coords.longitude
      }
    }),
    geoError => {
      error.value = geoError.code === 1
        ? 'Konum izni vermediniz. Şehir adıyla arama yapabilirsiniz.'
        : `Konum alınamadı: ${geoError.message}`
    },
    { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
  )
}

const saveProfile = payload => {
  try {
    const savedProfile = {
      ...profile.value,
      ...payload,
      activity: payload.activity || activity.value,
      plan: payload.plan || planningTime.value
    }
    localStorage.setItem('personalProfile', JSON.stringify(savedProfile))
    profile.value = savedProfile
    characterGender.value = savedProfile.gender || characterGender.value
    currentPlan.value = {
      ...currentPlan.value,
      name: savedProfile.name || currentPlan.value.name,
      surname: savedProfile.surname || currentPlan.value.surname,
      gender: savedProfile.gender || currentPlan.value.gender
    }
    profileOpen.value = false
  } catch (saveError) {
    error.value = `Profil kaydedilemedi: ${saveError.message}`
  }
}

const saveFeedback = ({ rating, reason = '' }) => {
  try {
    const feedback = createOutfitFeedback({
      rating,
      reason,
      city: weatherData.value?.city,
      temp: selectedWeather.value?.temp,
      activity: activity.value,
      planningTime: planningTime.value.mode === 'custom'
        ? planningTime.value.dateTime
        : planningTime.value.mode
    })
    persistOutfitFeedback(localStorage, feedback)
    feedbackStatus.value = 'saved'
  } catch (feedbackError) {
    console.error('Outfit feedback save failed:', feedbackError)
    error.value = `Geri bildirim kaydedilemedi: ${feedbackError.message}`
  }
}

const openPlanEditor = () => {
  profileMenuOpen.value = false
  confirmDataDeletion.value = false
  editingPlan.value = true
}

const deleteLocalData = async () => {
  skipWardrobeStorage.value = true
  try {
    for (const key of ['personalProfile', 'personalWardrobe', 'outfitFeedback', 'recentCities', 'lastWeather', 'notificationPreference']) {
      localStorage.removeItem(key)
    }
    profile.value = null
    wardrobe.value = []
    currentPlan.value = emptyPlan()
    planningTime.value = { mode: 'now', dateTime: null }
    characterGender.value = 'female'
    activity.value = 'daily'
    activeHourly.value = null
    feedbackStatus.value = ''
    showResult.value = false
    editingPlan.value = false
    wardrobeOpen.value = false
    profileMenuOpen.value = false
    confirmDataDeletion.value = false
    weatherData.value = null
    wizardKey.value += 1
    error.value = null
    await nextTick()
  } catch (storageError) {
    error.value = `Bu cihazdaki kayıtlar silinemedi: ${storageError.message}`
  } finally {
    skipWardrobeStorage.value = false
  }
}

const closeProfileOnOutside = event => {
  if (!profileMenuRoot.value?.contains(event.target)) {
    profileMenuOpen.value = false
    confirmDataDeletion.value = false
  }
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
  document.addEventListener('pointerdown', closeProfileOnOutside)
  if (props.initialLocation) handleLocationSubmit(props.initialLocation)
})

onUnmounted(() => {
  document.removeEventListener('pointerdown', closeProfileOnOutside)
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
        <div ref="profileMenuRoot" class="profile-menu" @keydown.esc.stop="profileMenuOpen = false">
          <button
            type="button"
            class="profile-button"
            aria-controls="profile-dropdown"
            :aria-expanded="profileMenuOpen"
            @click="profileMenuOpen = !profileMenuOpen; confirmDataDeletion = false"
          >
            <UserRound :size="16" />
            <span class="profile-name">{{ profileDisplayName || 'Profil' }}</span>
            <ChevronDown :size="14" />
          </button>
          <transition name="dropdown">
            <section v-if="profileMenuOpen" id="profile-dropdown" class="profile-dropdown" aria-label="Profil ve plan">
              <header class="dropdown-heading">
                <div>
                  <p>{{ profileDisplayName || 'Kişisel planın' }}</p>
                  <small>{{ profile ? 'Bu cihazda kayıtlı profil' : 'Bu oturumdaki plan' }}</small>
                </div>
                <button type="button" aria-label="Menüyü kapat" @click="profileMenuOpen = false"><X :size="16" /></button>
              </header>
              <dl class="plan-details">
                <div><dt><MapPin :size="14" /> Şehir</dt><dd>{{ planCity }}</dd></div>
                <div><dt><Shirt :size="14" /> Aktivite</dt><dd>{{ planActivity }}</dd></div>
                <div><dt><Clock :size="14" /> Saat</dt><dd>{{ planTimeLabel }}</dd></div>
                <div><dt><UserRound :size="14" /> Karakter</dt><dd>{{ characterGender === 'male' ? 'Erkek' : 'Kadın' }}</dd></div>
              </dl>
              <div class="dropdown-actions">
                <button type="button" @click="profileMenuOpen = false; profileOpen = true">Profil bilgilerini düzenle</button>
                <button type="button" @click="openPlanEditor">Planı düzenle</button>
              </div>
              <div class="delete-data">
                <button v-if="!confirmDataDeletion" type="button" class="delete-trigger" @click="confirmDataDeletion = true">
                  <Trash2 :size="14" /> Bu cihazdaki kayıtları sil
                </button>
                <template v-else>
                  <p>Profil, gardırop ve geri bildirim kayıtları silinecek. Hava verileri için tekrar arama yapabilirsin.</p>
                  <div>
                    <button type="button" class="delete-confirm" @click="deleteLocalData">Kayıtları sil</button>
                    <button type="button" @click="confirmDataDeletion = false">Vazgeç</button>
                  </div>
                </template>
              </div>
            </section>
          </transition>
        </div>
      </div>
    </header>

    <main class="page">
      <section v-show="!showResult || editingPlan" class="search-panel" aria-label="Konum arama">
        <div>
          <p class="eyebrow">Günlük hazırlık</p>
          <h1>Hava durumuna göre ne giyeceksin?</h1>
        </div>
        <LocationInput
          :key="wizardKey"
          @submit="handleLocationSubmit"
          @use-location="handleUseLocation"
          @profile-save="saveProfile"
          :loading="loading"
          :profile="profile"
          :initial-plan="currentPlan"
          :editing="editingPlan"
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
            <WeatherCard
              :weather="selectedWeather"
              :character-gender="characterGender"
              :activity="activity"
              :active-hour="activeHourly"
              @active-hour="handleHourSelect"
              @activity="handleActivityChange"
            />
            <OutfitSuggestion
              :key="feedbackSession"
              :weather="selectedWeather"
              :plan-label="planTimeLabel"
              :activity="activity"
              :wardrobe="wardrobe"
              :feedback-status="feedbackStatus"
              @feedback="saveFeedback"
              @open-wardrobe="wardrobeOpen = true"
            />
          </section>
          <aside class="outfit-column" aria-label="Saatlik yol koşulu">
            <TravelPanel :weather="selectedWeather" :active-hour="activeHourly" @active-hour="handleHourSelect" />
          </aside>
        </div>
      </transition>
      <DestinationPanel v-if="showResult && weatherData" :weather="selectedWeather" />

      <section v-if="!showResult && !loading" class="empty-state">
        <span class="empty-icon"><Shirt :size="28" /></span>
        <h2>Hazırsan başlayalım</h2>
        <p>Karakterini seç, şehir ve planını belirle; hava durumuna göre kıyafet önerini hazırlayalım.</p>
      </section>
    </main>

    <footer class="footer">
      <span>Hava verisi: Open-Meteo</span>
      <span>Öneriler genel bilgilendirmedir.</span>
    </footer>
    <ProfileModal
      :open="profileOpen"
      :city="profile?.city || weatherData?.city || ''"
      :profile="profile"
      @close="profileOpen = false"
      @save="saveProfile"
    />
    <WardrobeDrawer
      :open="wardrobeOpen"
      :model-value="wardrobe"
      @update:model-value="wardrobe = $event"
      @close="wardrobeOpen = false"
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

.profile-menu {
  position: relative;
}

.profile-button:hover,
.profile-button[aria-expanded="true"] {
  border-color: #b7c8be;
  color: #33745b;
}

.profile-dropdown {
  position: absolute;
  top: calc(100% + 10px);
  right: 0;
  z-index: 50;
  width: min(340px, calc(100vw - 32px));
  padding: 16px;
  border: 1px solid #e1e6e3;
  border-radius: 15px;
  background: #fff;
  box-shadow: 0 18px 48px rgba(31, 42, 36, .16);
  text-align: left;
}

.dropdown-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid #edf0ee;
}

.dropdown-heading p {
  color: #26352e;
  font-size: .9rem;
  font-weight: 750;
}

.dropdown-heading small {
  color: #829087;
  font-size: .68rem;
}

.dropdown-heading button {
  width: 28px;
  height: 28px;
  display: grid;
  place-items: center;
  border: 0;
  border-radius: 50%;
  background: #f5f7f6;
  color: #68766f;
  cursor: pointer;
}

.plan-details {
  display: grid;
  gap: 9px;
  padding: 13px 0;
}

.plan-details div {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.plan-details dt {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #829087;
  font-size: .7rem;
}

.plan-details dd {
  color: #34443b;
  font-size: .72rem;
  font-weight: 700;
  text-align: right;
}

.dropdown-actions {
  display: grid;
  gap: 7px;
}

.dropdown-actions button,
.delete-data button {
  min-height: 36px;
  border: 1px solid #dfe5e2;
  border-radius: 9px;
  background: #fff;
  color: #425047;
  padding: 0 10px;
  cursor: pointer;
  text-align: left;
  font-size: .72rem;
}

.dropdown-actions button:hover {
  border-color: #b7c8be;
  background: #f7faf8;
}

.delete-data {
  margin-top: 12px;
  padding-top: 11px;
  border-top: 1px solid #edf0ee;
}

.delete-data .delete-trigger {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: 0;
  color: #9a3b2d;
  padding: 0;
}

.delete-data p {
  margin-bottom: 8px;
  color: #68766f;
  font-size: .68rem;
  line-height: 1.45;
}

.delete-data > div {
  display: flex;
  gap: 7px;
}

.delete-data .delete-confirm {
  border-color: #a44537;
  background: #a44537;
  color: #fff;
  font-weight: 700;
}

.dropdown-enter-active,
.dropdown-leave-active {
  transition: opacity .16s ease, transform .16s ease;
}

.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

@media (max-width: 640px) {
  .profile-name {
    display: none;
  }

  .profile-button {
    min-width: 38px;
    padding: 0 9px;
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
