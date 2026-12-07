<script setup>
import { MapPin, CloudSun, Droplets, Wind, Sun, Umbrella } from '@lucide/vue'

const props = defineProps({
  weather: Object
})

const weeklyOutfit = day => {
  const average = ((day.maxTemp ?? 20) + (day.minTemp ?? 15)) / 2
  if (average < 10) return 'Mont + katman'
  if (average < 15) return 'İnce ceket'
  if (average < 20) return 'Hırka veya gömlek'
  if (average < 25) return 'Hafif günlük kıyafet'
  return 'İnce üst + şort'
}

const dayLabel = time => new Intl.DateTimeFormat('tr-TR', { weekday: 'long' }).format(new Date(`${time}T12:00:00`))
</script>

<template>
  <div class="weather-card">
    <div class="weather-header">
      <h2 class="city-name"><MapPin :size="20" /> {{ weather.city }}</h2>
      <div class="weather-icon"><CloudSun :size="30" /></div>
    </div>

    <div class="weather-main">
      <div class="temperature">{{ Math.round(weather.temp) }}°C</div>
      <div class="feels-like">Hissedilen: {{ Math.round(weather.feelsLike) }}°C</div>
      <div class="condition">{{ weather.description }}</div>
    </div>

    <div class="weather-details">
      <div class="detail-item">
        <span class="detail-icon"><Droplets :size="18" /></span>
        <span class="detail-label">Nem</span>
        <span class="detail-value">{{ weather.humidity }}%</span>
      </div>
      <div class="detail-item">
        <span class="detail-icon"><Wind :size="18" /></span>
        <span class="detail-label">Rüzgar</span>
        <span class="detail-value">{{ Math.round(weather.windSpeed) }} km/sa</span>
      </div>
      <div v-if="weather.uvIndex !== null" class="detail-item">
        <span class="detail-icon"><Sun :size="18" /></span>
        <span class="detail-label">UV</span>
        <span class="detail-value">{{ weather.uvIndex }}</span>
      </div>
      <div class="detail-item">
        <span class="detail-icon"><Umbrella :size="18" /></span>
        <span class="detail-label">Yağış ihtimali</span>
        <span class="detail-value">%{{ weather.precipitationProbability ?? 0 }}</span>
      </div>
    </div>

    <div v-if="weather.hourly?.length" class="forecast-section">
      <h3>Saatlik tahmin</h3>
      <div class="forecast-row">
        <div v-for="hour in weather.hourly.slice(0, 8)" :key="hour.time" class="forecast-item">
          <span>{{ hour.time.slice(11, 16) }}</span>
          <strong>{{ Math.round(hour.temp) }}°</strong>
          <small>%{{ hour.precipitationProbability }}</small>
        </div>
      </div>
    </div>

    <div v-if="weather.daily?.length" class="forecast-section">
      <h3>Haftalık kıyafet planı</h3>
      <div class="daily-row">
        <div v-for="day in weather.daily" :key="day.time" class="daily-item">
          <span>{{ dayLabel(day.time) }}</span>
          <strong>{{ weeklyOutfit(day) }}</strong>
          <small>{{ day.condition }} · {{ day.precipitationProbability }}% yağış</small>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.weather-card {
  background: white;
  border: 1px solid #e1e6e3;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 10px 30px rgba(31, 42, 36, 0.04);
}

.weather-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.city-name {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 1.2rem;
  color: #26352e;
  font-weight: 600;
}

.weather-icon {
  width: 46px;
  height: 46px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: #edf3f0;
  color: #33745b;
}

.weather-main {
  text-align: center;
  margin-bottom: 2rem;
}

.temperature {
  font-family: 'Roboto Slab', Georgia, 'Times New Roman', serif;
  font-size: clamp(3.4rem, 8vw, 5.2rem);
  font-weight: 700;
  color: #26352e;
  margin-bottom: 0.5rem;
}

.feels-like {
  font-size: 1rem;
  color: #666;
  margin-bottom: 0.5rem;
}

.condition {
  font-size: 1.2rem;
  color: #888;
  text-transform: capitalize;
}

.weather-details {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}

.forecast-section {
  margin-top: 1.5rem;
}

.forecast-section h3 {
  margin-bottom: 0.75rem;
  color: #333;
  font-size: 1rem;
}

.forecast-row,
.daily-row {
  display: grid;
  gap: 0.5rem;
}

.forecast-row {
  grid-template-columns: repeat(4, 1fr);
}

.forecast-item,
.daily-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
  padding: 0.75rem 0.4rem;
  background: #f8f9fa;
  border-radius: 10px;
  color: #555;
  font-size: 0.82rem;
  text-align: center;
}

.daily-row {
  grid-template-columns: repeat(2, 1fr);
}

.detail-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 1rem;
  background: #f8f9fa;
  border-radius: 12px;
}

.detail-icon {
  font-size: 2rem;
  margin-bottom: 0.5rem;
}

.detail-label {
  font-size: 0.9rem;
  color: #666;
  margin-bottom: 0.25rem;
}

.detail-value {
  font-size: 1.1rem;
  font-weight: 600;
  color: #333;
}

@media (max-width: 640px) {
  .weather-card {
    padding: 1.5rem;
  }
  
  .temperature {
    font-size: 3rem;
  }
  
  .city-name {
    font-size: 1.2rem;
  }

  .forecast-row,
  .daily-row {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
