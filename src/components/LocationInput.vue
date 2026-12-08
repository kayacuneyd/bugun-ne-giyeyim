<script setup>
import { ref, watch } from 'vue'
import { Search, MapPin, Trash2, X, LoaderCircle, Clock, UserRound } from '@lucide/vue'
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
  }
})

const city = ref('')
const planMode = ref('now')
const customDateTime = ref('')
const profileName = ref('')
const profileGender = ref('female')
const showInlineProfile = ref(false)
const inlineCity = ref(props.cityHint)
watch(() => props.cityHint, value => {
  if (!inlineCity.value) inlineCity.value = value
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

const handleSubmit = () => {
  if (city.value.trim()) {
    emit('submit', {
      city: city.value.trim(),
      plan: {
        mode: planMode.value,
        dateTime: planMode.value === 'custom' ? customDateTime.value : null
      }
    })
    
    recentCities.value = addRecentCity(recentCities.value, city.value)
    localStorage.setItem('recentCities', JSON.stringify(recentCities.value))
    openInlineProfile()
  }
}

const selectRecentCity = (selectedCity) => {
  city.value = selectedCity
  handleSubmit()
}

const useCurrentLocation = () => {
  emit('use-location')
}

const removeCity = (cityName) => {
  recentCities.value = removeRecentCity(recentCities.value, cityName)
  localStorage.setItem('recentCities', JSON.stringify(recentCities.value))
}

const clearCities = () => {
  recentCities.value = clearRecentCities()
  localStorage.removeItem('recentCities')
}

const openInlineProfile = () => {
  if (props.profile) return
  inlineCity.value = city.value.trim() || props.cityHint
  showInlineProfile.value = true
}

const saveInlineProfile = () => {
  if (!profileName.value.trim()) return
  emit('profile-save', {
    name: profileName.value.trim(),
    gender: profileGender.value,
    city: inlineCity.value.trim() || city.value.trim(),
    notifications: false
  })
  showInlineProfile.value = false
}
</script>

<template>
  <div class="location-input">
    <div class="command-bar" :class="{ 'custom-time': planMode === 'custom' }">
      <div class="city-field">
        <span class="input-icon"><MapPin :size="18" /></span>
        <input
          v-model="city"
          @keyup.enter="handleSubmit"
          type="text"
          list="turkey-cities"
          placeholder="Şehir adı gir"
          :disabled="loading"
          class="input"
        />
        <datalist id="turkey-cities">
          <option value="Istanbul" />
          <option value="Ankara" />
          <option value="Izmir" />
          <option value="Antalya" />
          <option value="Bursa" />
          <option value="Muğla" />
          <option value="Erzurum" />
        </datalist>
        <button @click="useCurrentLocation" :disabled="loading" class="btn-location" title="Konumumu kullan">
          <MapPin :size="18" />
          <span class="sr-only">Konumumu kullan</span>
        </button>
      </div>

      <section v-if="showInlineProfile && !props.profile" class="inline-profile" aria-label="Kişisel bilgilerin">
        <div class="profile-intro">
          <span class="profile-avatar"><UserRound :size="18" /></span>
          <div>
            <small>Bir adımla kişiselleştir</small>
            <strong>Hava planını sana göre hazırlayalım</strong>
          </div>
        </div>
        <div class="profile-fields">
          <label>
            <span>Adın</span>
            <input v-model="profileName" type="text" placeholder="Adın" />
          </label>
          <label>
            <span>Konum</span>
            <input v-model="inlineCity" type="text" placeholder="Şehir" />
          </label>
          <div class="gender-inline" aria-label="Cinsiyet">
            <button type="button" :class="{ active: profileGender === 'female' }" @click="profileGender = 'female'">Bayan</button>
            <button type="button" :class="{ active: profileGender === 'male' }" @click="profileGender = 'male'">Bay</button>
          </div>
          <button type="button" class="profile-save" :disabled="!profileName.trim()" @click="saveInlineProfile">
            Kaydet
          </button>
        </div>
      </section>

      <div class="time-field">
        <Clock :size="16" />
        <select v-model="planMode" aria-label="Tavsiye zamanı">
          <option value="now">Şimdi</option>
          <option value="afternoon">Öğleden sonra</option>
          <option value="evening">Akşam</option>
          <option value="tomorrow-morning">Yarın sabah</option>
          <option value="custom">Saat seç</option>
        </select>
      </div>

      <input
        v-if="planMode === 'custom'"
        v-model="customDateTime"
        type="datetime-local"
        class="datetime-input"
      />
      <button @click="handleSubmit" :disabled="loading || !city.trim() || (planMode === 'custom' && !customDateTime)" class="btn-submit">
        <LoaderCircle v-if="loading" :size="18" class="spin" />
        <Search v-else :size="18" />
        <span>{{ loading ? 'Hazırlanıyor' : 'Tavsiye oluştur' }}</span>
      </button>
    </div>

    <div v-if="recentCities.length > 0" class="recent-cities">
      <span class="recent-label">Son aramalar:</span>
      <div v-for="recentCity in recentCities" :key="recentCity" class="recent-city">
        <button @click="selectRecentCity(recentCity)" class="recent-city-btn">{{ recentCity }}</button>
        <button @click="removeCity(recentCity)" class="recent-city-remove" :title="`${recentCity} aramasını kaldır`">
          <X :size="13" />
        </button>
      </div>
      <button @click="clearCities" class="clear-recent" title="Son aramaları temizle">
        <Trash2 :size="14" />
        <span>Temizle</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.location-input {
  width: min(620px, 100%);
  margin: 0 auto;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.command-bar {
  display: grid;
  grid-template-columns: minmax(220px, 1fr) 145px auto;
  align-items: center;
  gap: 6px;
  min-height: 62px;
  padding: 6px;
  margin-bottom: 12px;
  border: 1px solid #dde4e0;
  border-radius: 999px;
  background: white;
  box-shadow: 0 10px 28px rgba(38, 53, 46, 0.07);
}

.city-field,
.time-field {
  position: relative;
  min-width: 0;
  height: 48px;
}

.city-field {
  display: flex;
  align-items: center;
}

.input {
  width: 100%;
  height: 48px;
  padding: 0 52px 0 42px;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: #26352e;
  font-size: 0.92rem;
  outline: none;
}

.input:focus {
  background: #f7f9f8;
  box-shadow: inset 0 0 0 1px #dfe5e2;
}

.input-icon {
  position: absolute;
  left: 14px;
  z-index: 2;
  color: #33745b;
  pointer-events: none;
}

.btn-location,
.btn-submit {
  border: 0;
  cursor: pointer;
  transition: background 180ms ease, transform 180ms ease;
}

.btn-location {
  position: absolute;
  right: 5px;
  width: 38px;
  height: 38px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  color: #33745b;
  background: #edf3f0;
}

.time-field {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 0 10px;
  border-left: 1px solid #edf0ee;
  color: #68766f;
}

.time-field select {
  width: 100%;
  height: 38px;
  border: 0;
  background: transparent;
  color: #26352e;
  font-size: 0.82rem;
  outline: none;
  cursor: pointer;
}

.datetime-input {
  grid-column: 2;
  height: 42px;
  min-width: 0;
  border: 1px solid #dfe5e2;
  border-radius: 10px;
  padding: 0 8px;
  font-size: 0.75rem;
}

.command-bar.custom-time {
  grid-template-columns: minmax(180px, 1fr) 145px minmax(150px, 210px) auto;
}

.btn-submit {
  min-height: 48px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border-radius: 999px;
  padding: 0 18px;
  background: #26352e;
  color: white;
  white-space: nowrap;
  font-size: 0.82rem;
  font-weight: 700;
}

.btn-submit:hover:not(:disabled),
.btn-location:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.15);
}

.btn-submit:disabled,
.btn-location:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.recent-cities {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 0.5rem;
  align-items: center;
}

.recent-city {
  display: inline-flex;
  align-items: center;
  border: 1px solid #dfe3e8;
  border-radius: 999px;
  background: white;
  overflow: hidden;
}

.recent-label {
  color: #667085;
  font-size: 0.9rem;
}

.recent-city-btn {
  padding: 0.5rem 1rem;
  border: none;
  background: transparent;
  color: #344054;
  font-size: 0.9rem;
  cursor: pointer;
  transition: background 180ms ease;
}

.recent-city-btn:hover {
  background: #f2f4f7;
}

.recent-city-remove,
.clear-recent {
  border: 0;
  background: transparent;
  color: #667085;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.recent-city-remove {
  width: 28px;
  height: 28px;
  border-left: 1px solid #eaecf0;
}

.clear-recent {
  gap: 0.35rem;
  min-height: 36px;
  padding: 0 0.65rem;
  border-radius: 999px;
  border: 1px solid #dfe3e8;
}

.inline-profile {
  display: grid;
  grid-template-columns: 190px minmax(0, 1fr);
  align-items: center;
  gap: 10px;
  margin: 0 0 12px;
  padding: 10px;
  border: 1px solid #dde4e0;
  border-radius: 16px;
  background: #fbfcfb;
  box-shadow: 0 8px 24px rgba(38, 53, 46, 0.06);
  text-align: left;
}
.profile-intro {
  display:flex;
  align-items:center;
  gap:8px;
}
.profile-intro small,
.profile-intro strong { display:block; }
.profile-intro small { color:#33745b;font-size:.64rem;text-transform:uppercase;letter-spacing:.06em; }
.profile-intro strong { margin-top:3px;color:#26352e;font-family:'Aleo',Georgia,serif;font-size:.76rem;line-height:1.25; }
.profile-avatar { width:36px;height:36px;flex:0 0 auto;display:grid;place-items:center;border-radius:50%;background:#edf3f0;color:#33745b; }
.profile-fields { display:grid;grid-template-columns:minmax(90px,1fr) minmax(100px,1fr) 116px 68px;gap:6px;align-items:end; }
.profile-fields label { display:flex;flex-direction:column;gap:3px;color:#68766f;font-size:.66rem; }
.profile-fields input { height:38px;width:100%;border:1px solid #dfe5e2;border-radius:9px;background:white;padding:0 9px;font-size:.76rem;outline:none; }
.gender-inline { display:grid;grid-template-columns:1fr 1fr;gap:3px;height:38px;padding:3px;border:1px solid #dfe5e2;border-radius:9px;background:white; }
.gender-inline button { border:0;border-radius:6px;background:transparent;color:#68766f;font-size:.68rem;cursor:pointer; }
.gender-inline button.active { background:#edf3f0;color:#286248;font-weight:700; }
.profile-save { height:38px;border:0;border-radius:9px;background:#26352e;color:white;font-size:.72rem;font-weight:700;cursor:pointer; }
.profile-save:disabled { opacity:.45;cursor:not-allowed; }

@media (max-width: 640px) {
  .command-bar {
    grid-template-columns: minmax(0, 1fr) 118px;
    border-radius: 18px;
  }

  .city-field {
    grid-column: 1 / -1;
  }

  .time-field {
    border-left: 0;
  }

  .datetime-input {
    grid-column: 1 / -1;
  }

  .command-bar.custom-time {
    grid-template-columns: minmax(0, 1fr) 118px;
  }

  .btn-submit {
    min-width: 118px;
    padding: 0 12px;
  }
  .inline-profile { grid-template-columns:1fr; }
  .profile-fields { grid-template-columns:1fr 1fr; }
  .gender-inline,.profile-save { width:100%; }
}
</style>
