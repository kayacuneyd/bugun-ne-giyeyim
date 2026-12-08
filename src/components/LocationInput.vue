<script setup>
import { computed, ref, watch } from 'vue'
import { ArrowLeft, ArrowRight, Check, Clock, LoaderCircle, MapPin, Search, Trash2, UserRound, X } from '@lucide/vue'
import { addRecentCity, removeRecentCity, clearRecentCities } from '../utils/recentCities'

const emit = defineEmits(['submit', 'use-location', 'profile-save'])
const props = defineProps({
  loading: Boolean,
  profile: {
    type: Object,
    default: null
  },
  cityHint: {
    type: String,
    default: ''
  },
  initialPlan: {
    type: Object,
    default: () => ({})
  },
  editing: Boolean
})

const steps = [
  { title: 'Karakterin', subtitle: 'Kendini seç' },
  { title: 'Şehrin', subtitle: 'Nerede olacaksın?' },
  { title: 'Planın', subtitle: 'Ne zaman çıkıyorsun?' }
]
const currentStep = ref(1)
const gender = ref(props.initialPlan.gender || props.profile?.gender || 'female')
const firstName = ref(props.initialPlan.name || props.profile?.name || '')
const surname = ref(props.initialPlan.surname || props.profile?.surname || '')
const saveToProfile = ref(false)
const city = ref(props.initialPlan.city || props.profile?.city || props.cityHint || '')
const planMode = ref(props.initialPlan.plan?.mode || props.profile?.plan?.mode || 'now')
const customDateTime = ref(props.initialPlan.plan?.dateTime || props.profile?.plan?.dateTime || '')
const activity = ref(props.initialPlan.activity || props.profile?.activity || 'daily')

watch(() => props.cityHint, value => {
  if (!city.value) city.value = value
})
watch(() => props.profile, profile => {
  if (!profile) return
  gender.value = profile.gender || gender.value
  firstName.value = profile.name || firstName.value
  surname.value = profile.surname || surname.value
  if (!city.value) city.value = profile.city || ''
}, { immediate: true })
watch(() => props.editing, editing => {
  if (!editing) return
  currentStep.value = 1
  gender.value = props.initialPlan.gender || gender.value
  firstName.value = props.initialPlan.name || firstName.value
  surname.value = props.initialPlan.surname || surname.value
  city.value = props.initialPlan.city || city.value
  planMode.value = props.initialPlan.plan?.mode || planMode.value
  customDateTime.value = props.initialPlan.plan?.dateTime || customDateTime.value
  activity.value = props.initialPlan.activity || activity.value
})

const readRecentCities = () => {
  try {
    const value = JSON.parse(localStorage.getItem('recentCities') || '[]')
    return Array.isArray(value) ? value : []
  } catch {
    return []
  }
}
const recentCities = ref(readRecentCities())
const avatarPath = gender => `${import.meta.env.BASE_URL}avatars/${gender}.svg`

const toLocalDateTime = date => {
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000)
  return localDate.toISOString().slice(0, 16)
}
const minDateTime = computed(() => toLocalDateTime(new Date()))
const maxDateTime = computed(() => toLocalDateTime(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)))
const dateOutsideForecast = computed(() => planMode.value === 'custom' && (
  !customDateTime.value || customDateTime.value < minDateTime.value || customDateTime.value > maxDateTime.value
))
const canContinue = computed(() => {
  if (currentStep.value === 2) return Boolean(city.value.trim())
  if (currentStep.value === 3) return !dateOutsideForecast.value && (!saveToProfile.value || Boolean(firstName.value.trim()))
  return true
})

const profilePayload = () => ({
  name: firstName.value.trim(),
  surname: surname.value.trim(),
  gender: gender.value,
  city: city.value.trim() || 'Konumum',
  activity: activity.value,
  plan: {
    mode: planMode.value,
    dateTime: planMode.value === 'custom' ? customDateTime.value : null
  },
  notifications: props.profile?.notifications || false
})

const planPayload = location => ({
  ...(location ? { location } : { city: city.value.trim() }),
  plan: {
    mode: planMode.value,
    dateTime: planMode.value === 'custom' ? customDateTime.value : null
  },
  name: firstName.value.trim(),
  surname: surname.value.trim(),
  gender: gender.value,
  activity: activity.value
})

const continueStep = () => {
  if (!canContinue.value || props.loading) return
  if (currentStep.value < steps.length) {
    currentStep.value += 1
    return
  }

  if (saveToProfile.value) emit('profile-save', profilePayload())
  if (city.value.trim()) {
    recentCities.value = addRecentCity(recentCities.value, city.value)
    localStorage.setItem('recentCities', JSON.stringify(recentCities.value))
  }
  emit('submit', planPayload())
}

const useCurrentLocation = () => {
  if (saveToProfile.value) emit('profile-save', profilePayload())
  emit('use-location', planPayload({ current: true }))
}

const selectRecentCity = selectedCity => {
  city.value = selectedCity
}

const removeCity = cityName => {
  recentCities.value = removeRecentCity(recentCities.value, cityName)
  localStorage.setItem('recentCities', JSON.stringify(recentCities.value))
}

const clearCities = () => {
  recentCities.value = clearRecentCities()
  localStorage.removeItem('recentCities')
}
</script>

<template>
  <section class="setup-card" aria-label="Kişisel hava ve kıyafet planı">
    <div class="stepper" aria-label="Plan oluşturma adımları">
      <div
        v-for="(step, index) in steps"
        :key="step.title"
        class="stepper-item"
        :class="{ active: currentStep === index + 1, complete: currentStep > index + 1 }"
      >
        <span class="step-number">
          <Check v-if="currentStep > index + 1" :size="15" />
          <span v-else>{{ index + 1 }}</span>
        </span>
        <span class="step-copy">
          <strong>{{ step.title }}</strong>
          <small>{{ step.subtitle }}</small>
        </span>
        <span v-if="index < steps.length - 1" class="step-connector"></span>
      </div>
    </div>

    <div
      class="progress-track"
      role="progressbar"
      :aria-valuenow="currentStep"
      aria-valuemin="1"
      :aria-valuemax="steps.length"
      :aria-label="`${steps[currentStep - 1].title} adımı`"
    >
      <span :style="{ width: `${(currentStep / steps.length) * 100}%` }"></span>
    </div>

    <Transition name="step" mode="out-in">
      <div v-if="currentStep === 1" key="character" class="step-content">
        <div class="step-heading">
          <span class="step-icon"><UserRound :size="18" /></span>
          <div>
            <p class="step-kicker">1 / 3 · Karakterini oluştur</p>
            <h2>Bugün nasıl görünüyorsun?</h2>
            <p>Karakterin hava durumuna göre sana uygun kıyafetleri giyecek.</p>
          </div>
        </div>

        <div class="character-options" role="group" aria-label="Karakter seçimi">
          <button
            type="button"
            class="character-option"
            :class="{ selected: gender === 'female' }"
            :aria-pressed="gender === 'female'"
            @click="gender = 'female'"
          >
            <img :src="avatarPath('female')" alt="" />
            <span><strong>Kadın karakter</strong><small>Tarzını seç</small></span>
            <Check v-if="gender === 'female'" :size="17" class="selected-check" />
          </button>
          <button
            type="button"
            class="character-option"
            :class="{ selected: gender === 'male' }"
            :aria-pressed="gender === 'male'"
            @click="gender = 'male'"
          >
            <img :src="avatarPath('male')" alt="" />
            <span><strong>Erkek karakter</strong><small>Tarzını seç</small></span>
            <Check v-if="gender === 'male'" :size="17" class="selected-check" />
          </button>
        </div>

        <div class="name-fields">
          <label>
            <span>Adın <small>(isteğe bağlı)</small></span>
            <input v-model="firstName" type="text" autocomplete="given-name" placeholder="Örn. Deniz" />
          </label>
          <label>
            <span>Soyadın <small>(isteğe bağlı)</small></span>
            <input v-model="surname" type="text" autocomplete="family-name" placeholder="Örn. Yılmaz" />
          </label>
        </div>
        <label class="save-profile-option">
          <input v-model="saveToProfile" type="checkbox" />
          <span>
            <strong>Karakterimi bu cihazda kaydet</strong>
            <small>İsteğe bağlı. Adın, soyadın ve karakter seçimin bu tarayıcıda saklanır.</small>
          </span>
        </label>
      </div>

      <div v-else-if="currentStep === 2" key="city" class="step-content">
        <div class="step-heading">
          <span class="step-icon"><MapPin :size="18" /></span>
          <div>
            <p class="step-kicker">2 / 3 · Konum</p>
            <h2>Hangi şehir için hazırlanalım?</h2>
            <p>Şehir adını yazabilir veya konumunu isteğe bağlı paylaşabilirsin.</p>
          </div>
        </div>

        <div class="city-entry">
          <MapPin :size="19" />
          <input
            v-model="city"
            @keyup.enter="continueStep"
            type="text"
            list="turkey-cities"
            autocomplete="address-level2"
            placeholder="Şehir adı, ör. İstanbul"
            :disabled="loading"
            aria-label="Şehir"
          />
          <datalist id="turkey-cities">
            <option value="İstanbul" />
            <option value="Ankara" />
            <option value="İzmir" />
            <option value="Antalya" />
            <option value="Bursa" />
            <option value="Muğla" />
            <option value="Erzurum" />
          </datalist>
          <button type="button" class="location-button" :disabled="loading" @click="useCurrentLocation">
            <MapPin :size="16" />
            <span>Konumumu kullan</span>
          </button>
        </div>

        <div v-if="recentCities.length" class="recent-cities">
          <div class="recent-heading"><span>Son aramalar</span>
            <button type="button" class="clear-recent" @click="clearCities"><Trash2 :size="13" /> Temizle</button>
          </div>
          <div class="recent-list">
            <span v-for="recentCity in recentCities" :key="recentCity" class="recent-city">
              <button type="button" @click="selectRecentCity(recentCity)">{{ recentCity }}</button>
              <button type="button" :aria-label="`${recentCity} aramasını kaldır`" @click="removeCity(recentCity)"><X :size="13" /></button>
            </span>
          </div>
        </div>
      </div>

      <div v-else key="plan" class="step-content">
        <div class="step-heading">
          <span class="step-icon"><Clock :size="18" /></span>
          <div>
            <p class="step-kicker">3 / 3 · Planını tamamla</p>
            <h2>Ne zaman, ne için dışarı çıkıyorsun?</h2>
            <p>Seçtiğin saat ve aktiviteye göre önerini hazırlayalım.</p>
          </div>
        </div>

        <label class="field-label" for="setup-activity-mode">Aktivite</label>
        <select id="setup-activity-mode" v-model="activity" class="activity-select">
          <option value="daily">Gündelik</option>
          <option value="work">İş / okul</option>
          <option value="sport">Spor</option>
          <option value="walk">Şehir gezisi</option>
          <option value="night">Akşam dışarı</option>
          <option value="beach">Sahil / yüzme</option>
        </select>

        <span class="field-label">Dışarı çıkış zamanı</span>
        <div class="time-options" role="group" aria-label="Dışarı çıkış zamanı">
          <button type="button" :class="{ active: planMode === 'now' }" @click="planMode = 'now'">Şimdi</button>
          <button type="button" :class="{ active: planMode === 'afternoon' }" @click="planMode = 'afternoon'">Öğleden sonra</button>
          <button type="button" :class="{ active: planMode === 'evening' }" @click="planMode = 'evening'">Akşam</button>
          <button type="button" :class="{ active: planMode === 'tomorrow-morning' }" @click="planMode = 'tomorrow-morning'">Yarın sabah</button>
          <button type="button" :class="{ active: planMode === 'custom' }" @click="planMode = 'custom'">Tarih ve saat seç</button>
        </div>
        <label v-if="planMode === 'custom'" class="datetime-field">
          <span>Tarih ve saat</span>
          <input v-model="customDateTime" type="datetime-local" :min="minDateTime" :max="maxDateTime" />
          <small>Hava tahmini için önümüzdeki 7 gün içinden seçim yap.</small>
        </label>

        <div class="plan-summary">
          <span><strong>{{ firstName.trim() || 'Karakterin' }}</strong><small>{{ city || 'Şehrin' }} · {{ activity === 'daily' ? 'Gündelik plan' : 'Aktivite seçildi' }}</small></span>
          <Check :size="17" />
        </div>
      </div>
    </Transition>

    <div class="step-actions">
      <button v-if="currentStep > 1" type="button" class="back-button" :disabled="loading" @click="currentStep -= 1">
        <ArrowLeft :size="16" /> Geri
      </button>
      <span v-else class="privacy-note">Üyelik gerekmez · İstediğin zaman değiştirebilirsin</span>
      <button type="button" class="continue-button" :disabled="!canContinue || loading" @click="continueStep">
        <LoaderCircle v-if="loading && currentStep === 3" :size="17" class="spin" />
        <Search v-else-if="currentStep === 3" :size="17" />
        <ArrowRight v-else :size="17" />
        <span>{{ loading && currentStep === 3 ? 'Hazırlanıyor' : currentStep === 3 ? 'Önerimi oluştur' : 'Devam et' }}</span>
      </button>
    </div>
    <p v-if="currentStep === 3 && planMode === 'custom' && dateOutsideForecast" class="date-error" role="alert">
      Lütfen şu andan başlayarak önümüzdeki 7 gün içinde bir tarih seç.
    </p>
  </section>
</template>

<style scoped>
.setup-card { width:min(760px,100%); margin:0 auto; padding:24px; border:1px solid #e1e6e3; border-radius:22px; background:#fff; box-shadow:0 16px 42px rgba(38,53,46,.08); text-align:left; }
.stepper { display:grid; grid-template-columns:repeat(3,1fr); align-items:center; margin:0 auto 12px; }
.stepper-item { position:relative; display:flex; align-items:center; gap:9px; color:#98a39d; }
.step-number { position:relative; z-index:1; width:31px; height:31px; flex:0 0 auto; display:grid; place-items:center; border:1px solid #dfe5e2; border-radius:50%; background:#fff; font-size:.76rem; font-weight:750; }
.step-copy { display:flex; flex-direction:column; gap:2px; }
.step-copy strong { font-size:.76rem; }
.step-copy small { font-size:.64rem; }
.stepper-item.active { color:#286248; }
.stepper-item.active .step-number,.stepper-item.complete .step-number { border-color:#33745b; background:#33745b; color:#fff; }
.step-connector { height:1px; flex:1; margin:0 12px; background:#e4e9e6; }
.progress-track { height:3px; overflow:hidden; border-radius:999px; background:#edf1ee; }
.progress-track span { display:block; height:100%; border-radius:inherit; background:#33745b; transition:width .25s ease; }
.step-content { min-height:340px; padding:27px 2px 12px; }
.step-heading { display:flex; align-items:flex-start; gap:12px; margin-bottom:22px; }
.step-icon { width:38px; height:38px; flex:0 0 auto; display:grid; place-items:center; border-radius:12px; background:#edf3f0; color:#33745b; }
.step-kicker { margin-bottom:5px; color:#33745b; font-size:.68rem; font-weight:750; letter-spacing:.08em; text-transform:uppercase; }
.step-heading h2 { margin-bottom:5px; color:#26352e; font-family:'Aleo',Georgia,serif; font-size:1.28rem; line-height:1.2; }
.step-heading p:last-child { color:#829087; font-size:.8rem; line-height:1.5; }
.character-options { display:grid; grid-template-columns:1fr 1fr; gap:12px; }
.character-option { position:relative; min-height:116px; display:flex; align-items:center; gap:12px; padding:12px 15px; border:1px solid #e1e6e3; border-radius:15px; background:#fbfcfb; color:#26352e; text-align:left; cursor:pointer; transition:border-color .18s ease,background .18s ease,transform .18s ease; }
.character-option:hover { transform:translateY(-2px); }
.character-option.selected { border-color:#33745b; background:#f0f6f2; box-shadow:0 0 0 2px rgba(51,116,91,.08); }
.character-option img { width:68px; height:88px; object-fit:contain; object-position:center bottom; }
.character-option span { display:flex; flex-direction:column; gap:5px; }
.character-option strong { font-size:.84rem; }
.character-option small { color:#829087; font-size:.72rem; }
.selected-check { position:absolute; top:10px; right:10px; color:#33745b; }
.name-fields { display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-top:17px; }
.name-fields label,.datetime-field { display:flex; flex-direction:column; gap:7px; color:#68766f; font-size:.72rem; font-weight:700; }
.name-fields label span small { font-weight:400; }
.name-fields input,.city-entry input,.activity-select,.datetime-field input { width:100%; height:46px; border:1px solid #dfe5e2; border-radius:11px; background:#fff; color:#26352e; padding:0 12px; outline:none; }
.name-fields input:focus,.city-entry:focus-within,.activity-select:focus,.datetime-field input:focus { border-color:#33745b; box-shadow:0 0 0 3px rgba(51,116,91,.09); }
.save-profile-option { display:flex; align-items:flex-start; gap:10px; margin-top:14px; padding:12px; border:1px solid #e7ece9; border-radius:12px; background:#fbfcfb; cursor:pointer; }
.save-profile-option input { width:17px; height:17px; margin:2px 0 0; accent-color:#33745b; }
.save-profile-option span { display:flex; flex-direction:column; gap:4px; }
.save-profile-option strong { color:#425047; font-size:.76rem; }
.save-profile-option small { color:#829087; font-size:.68rem; line-height:1.4; }
.city-entry { min-height:58px; display:flex; align-items:center; gap:10px; padding:5px 6px 5px 14px; border:1px solid #dfe5e2; border-radius:14px; color:#33745b; }
.city-entry input { height:44px; min-width:0; flex:1; border:0; padding:0; box-shadow:none; }
.city-entry input:focus { box-shadow:none; }
.location-button { min-height:42px; display:flex; align-items:center; justify-content:center; gap:6px; border:0; border-radius:10px; background:#edf3f0; color:#286248; padding:0 12px; font-size:.72rem; font-weight:700; cursor:pointer; white-space:nowrap; }
.location-button:disabled { opacity:.55; cursor:not-allowed; }
.recent-cities { margin-top:18px; }
.recent-heading { display:flex; align-items:center; justify-content:space-between; margin-bottom:8px; color:#829087; font-size:.72rem; }
.clear-recent { display:flex; align-items:center; gap:4px; border:0; background:transparent; color:#829087; cursor:pointer; font-size:.68rem; }
.recent-list { display:flex; flex-wrap:wrap; gap:7px; }
.recent-city { display:inline-flex; align-items:center; overflow:hidden; border:1px solid #e1e6e3; border-radius:999px; background:#fff; }
.recent-city button { min-height:32px; border:0; background:transparent; color:#425047; padding:0 10px; cursor:pointer; font-size:.72rem; }
.recent-city button+button { width:30px; display:grid; place-items:center; border-left:1px solid #edf0ee; padding:0; color:#829087; }
.field-label { display:block; margin-bottom:7px; color:#68766f; font-size:.72rem; font-weight:700; }
.activity-select { margin-bottom:18px; }
.time-options { display:grid; grid-template-columns:repeat(3,1fr); gap:8px; }
.time-options button { min-height:42px; border:1px solid #dfe5e2; border-radius:10px; background:#fff; color:#68766f; padding:0 9px; cursor:pointer; font-size:.72rem; transition:.16s ease; }
.time-options button:hover { border-color:#a9b9af; }
.time-options button.active { border-color:#33745b; background:#edf3f0; color:#286248; font-weight:750; }
.datetime-field { margin-top:16px; }
.datetime-field small { color:#829087; font-weight:400; }
.plan-summary { display:flex; align-items:center; gap:10px; margin-top:18px; padding:10px 12px; border:1px solid #e7ece9; border-radius:12px; background:#fbfcfb; color:#33745b; }
.plan-summary>span:nth-child(2) { flex:1; display:flex; flex-direction:column; gap:3px; }
.plan-summary strong { color:#26352e; font-size:.76rem; }
.plan-summary small { color:#829087; font-size:.68rem; }
.step-actions { display:flex; align-items:center; justify-content:space-between; gap:12px; padding-top:14px; border-top:1px solid #edf0ee; }
.privacy-note { color:#98a39d; font-size:.68rem; }
.back-button,.continue-button { min-height:44px; display:inline-flex; align-items:center; justify-content:center; gap:7px; border-radius:11px; padding:0 16px; font-size:.76rem; font-weight:750; cursor:pointer; }
.back-button { border:1px solid #dfe5e2; background:#fff; color:#68766f; }
.continue-button { margin-left:auto; border:0; background:#26352e; color:#fff; }
.continue-button:hover:not(:disabled) { background:#33745b; }
.continue-button:disabled,.back-button:disabled { opacity:.5; cursor:not-allowed; }
.date-error { margin-top:9px; color:#9a3b2d; font-size:.72rem; }
.spin { animation:spin .9s linear infinite; }
@keyframes spin { to { transform:rotate(360deg); } }
.step-enter-active,.step-leave-active { transition:opacity .15s ease,transform .15s ease; }
.step-enter-from { opacity:0; transform:translateX(10px); }
.step-leave-to { opacity:0; transform:translateX(-10px); }
@media(max-width:600px) {
  .setup-card { padding:16px; border-radius:18px; }
  .step-content { min-height:0; padding-top:21px; padding-bottom:18px; }
  .stepper-item { gap:6px; }
  .step-copy small { display:none; }
  .step-copy strong { font-size:.68rem; }
  .step-connector { margin:0 6px; }
  .character-options { gap:8px; }
  .character-option { min-height:100px; gap:7px; padding:9px; }
  .character-option img { width:50px; height:70px; }
  .character-option strong { font-size:.72rem; }
  .character-option small { font-size:.65rem; }
  .name-fields { gap:8px; }
  .name-fields input { padding:0 9px; }
  .city-entry { flex-wrap:wrap; padding:7px 10px; }
  .city-entry input { width:calc(100% - 32px); flex:none; }
  .location-button { width:100%; }
  .time-options { grid-template-columns:1fr 1fr; }
  .time-options button:last-child { grid-column:1/-1; }
}
@media(prefers-reduced-motion:reduce) {
  *,*::before,*::after { transition-duration:.01ms !important; animation-duration:.01ms !important; }
}
</style>
