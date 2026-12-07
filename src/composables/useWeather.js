import { ref } from 'vue'
import { fetchWeatherData } from '../services/weather.js'

export function useWeather() {
  let savedWeather = null
  try {
    savedWeather = JSON.parse(localStorage.getItem('lastWeather') || 'null')
  } catch {
    savedWeather = null
  }
  const weatherData = ref(savedWeather)
  const loading = ref(false)
  const error = ref(null)

  const fetchWeather = async (location) => {
    loading.value = true
    error.value = null
    weatherData.value = null
    try {
      weatherData.value = await fetchWeatherData(location)
      try {
        localStorage.setItem('lastWeather', JSON.stringify(weatherData.value))
      } catch {
        // Storage can be unavailable in private browsing or restricted contexts.
      }
    } catch (err) {
      if (err.code === 'CITY_NOT_FOUND') {
        error.value = err.message
      } else if (typeof navigator !== 'undefined' && !navigator.onLine) {
        error.value = 'Çevrimdışısınız. Kaydedilmiş son hava bilgisi gösteriliyor.'
        weatherData.value = savedWeather
      } else {
        error.value = 'Hava durumu bilgisi alınamadı. İnternet bağlantınızı ve tekrar deneyin.'
      }
      console.error('Weather API Error:', err)
    } finally {
      loading.value = false
    }
  }

  return { weatherData, loading, error, fetchWeather }
}
