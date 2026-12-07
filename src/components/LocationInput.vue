<script setup>
import { ref } from 'vue'
import { Search, MapPin, Trash2, X, LoaderCircle } from '@lucide/vue'
import { addRecentCity, removeRecentCity, clearRecentCities } from '../utils/recentCities'

const emit = defineEmits(['submit', 'use-location'])
const props = defineProps({
  loading: Boolean
})

const city = ref('')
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
    emit('submit', city.value.trim())
    
    recentCities.value = addRecentCity(recentCities.value, city.value)
    localStorage.setItem('recentCities', JSON.stringify(recentCities.value))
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
</script>

<template>
  <div class="location-input">
    <div class="input-group">
      <input
        v-model="city"
        @keyup.enter="handleSubmit"
        type="text"
        placeholder="Şehir adı gir (örn: Stuttgart, Istanbul)"
        :disabled="loading"
        class="input"
      />
      <button @click="handleSubmit" :disabled="loading || !city.trim()" class="btn-submit">
        <LoaderCircle v-if="loading" :size="20" class="spin" />
        <Search v-else :size="20" />
        <span class="sr-only">{{ loading ? 'Aranıyor' : 'Ara' }}</span>
      </button>
      <button @click="useCurrentLocation" :disabled="loading" class="btn-location" title="Konumumu kullan">
        <MapPin :size="20" />
        <span class="sr-only">Konumumu kullan</span>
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

.input-group {
  display: flex;
  justify-content: center;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.input {
  flex: 1;
  padding: 1rem 1.5rem;
  border: none;
  border-radius: 12px;
  font-size: 1rem;
  background: white;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
}

.input:focus {
  outline: none;
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.15);
  transform: translateY(-2px);
}

.input:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-submit,
.btn-location {
  padding: 1rem 1.5rem;
  border: none;
  border-radius: 12px;
  font-size: 1.5rem;
  cursor: pointer;
  background: white;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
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

@media (max-width: 640px) {
  .input-group {
    flex-direction: column;
  }
  
  .btn-submit,
  .btn-location {
    width: 100%;
  }
}
</style>
