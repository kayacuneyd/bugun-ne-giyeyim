const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search'
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast'

export function weatherCondition(code) {
  if ([0, 1].includes(code)) return { condition: 'Clear', description: 'Açık' }
  if ([2, 3].includes(code)) return { condition: 'Clouds', description: 'Bulutlu' }
  if ([45, 48].includes(code)) return { condition: 'Fog', description: 'Sisli' }
  if ([51, 53, 55, 56, 57].includes(code)) return { condition: 'Drizzle', description: 'Çiseleme' }
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return { condition: 'Rain', description: 'Yağmurlu' }
  if ([71, 73, 75, 77, 85, 86].includes(code)) return { condition: 'Snow', description: 'Karlı' }
  if ([95, 96, 99].includes(code)) return { condition: 'Thunderstorm', description: 'Fırtınalı' }
  return { condition: 'Clouds', description: 'Hava durumu' }
}

async function getJson(url, fetchImpl) {
  const response = await fetchImpl(url)
  if (!response.ok) throw new Error(`Weather service returned HTTP ${response.status}`)
  return response.json()
}

export async function fetchWeatherData(location, fetchImpl = fetch) {
  let latitude, longitude, city
  if (typeof location === 'string') {
    city = location.trim()
    if (!city) throw new TypeError('Şehir adı boş olamaz.')
    const url = new URL(GEOCODING_URL)
    url.searchParams.set('name', city)
    url.searchParams.set('count', '1')
    url.searchParams.set('language', 'tr')
    url.searchParams.set('format', 'json')
    const geo = await getJson(url, fetchImpl)
    if (!geo.results?.length) {
      const error = new Error('Şehir bulunamadı. Lütfen farklı bir şehir deneyin.')
      error.code = 'CITY_NOT_FOUND'
      throw error
    }
    ;({ latitude, longitude } = geo.results[0])
    city = geo.results[0].name
  } else {
    latitude = Number(location?.lat)
    longitude = Number(location?.lon)
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) {
      throw new TypeError('Geçerli bir konum gerekli.')
    }
    city = 'Konumum'
  }
  const url = new URL(FORECAST_URL)
  url.searchParams.set('latitude', String(latitude))
  url.searchParams.set('longitude', String(longitude))
  url.searchParams.set('current', 'temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,rain,snowfall')
  url.searchParams.set('timezone', 'auto')
  const forecast = await getJson(url, fetchImpl)
  const current = forecast.current
  if (!current || !Number.isFinite(current.temperature_2m)) throw new Error('Hava durumu verisi eksik.')
  const mapped = weatherCondition(current.weather_code)
  return {
    city,
    temp: current.temperature_2m,
    feelsLike: current.apparent_temperature,
    humidity: current.relative_humidity_2m,
    windSpeed: current.wind_speed_10m,
    ...mapped,
    isRaining: (current.rain ?? 0) > 0 || ['Rain', 'Drizzle', 'Thunderstorm'].includes(mapped.condition),
    isSnowing: (current.snowfall ?? 0) > 0 || mapped.condition === 'Snow'
  }
}
