import { ref } from 'vue'
import { fetchWeatherData } from '../services/weather.js'

export function useWeather() {
  const weatherData = ref(null)
  const loading = ref(false)
  const error = ref(null)

  const fetchWeather = async (location) => {
    loading.value = true
    error.value = null
    weatherData.value = null
    try {
      weatherData.value = await fetchWeatherData(location)
    } catch (err) {
      error.value = err.code === 'CITY_NOT_FOUND' ? err.message : 'Hava durumu bilgisi alınamadı. Lütfen tekrar deneyin.'
      console.error('Weather API Error:', err)
    } finally {
      loading.value = false
    }
  }

  return { weatherData, loading, error, fetchWeather }
}
