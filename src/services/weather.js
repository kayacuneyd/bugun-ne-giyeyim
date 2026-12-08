const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search'
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast'
const weatherCache = new Map()
const CACHE_TTL_MS = 10 * 60 * 1000

export function clearWeatherCache() {
  weatherCache.clear()
}

function formatCityTime(date, timezone) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone || undefined,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  }).formatToParts(date)
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]))
  return `${values.year}-${values.month}-${values.day}T${values.hour}:${values.minute}`
}

function wallTimeValue(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(value || '')
  if (!match) return NaN
  const [, year, month, day, hour, minute] = match.map(Number)
  return Date.UTC(year, month - 1, day, hour, minute)
}

function addCalendarDays(value, days, hour, minute) {
  const date = value.slice(0, 10).split('-').map(Number)
  const shifted = new Date(Date.UTC(date[0], date[1] - 1, date[2] + days))
  const year = shifted.getUTCFullYear()
  const month = String(shifted.getUTCMonth() + 1).padStart(2, '0')
  const day = String(shifted.getUTCDate()).padStart(2, '0')
  return `${year}-${month}-${day}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
}

function targetTimeForPlan(weather, plan) {
  if (plan.mode === 'custom') return plan.dateTime
  const cityNow = formatCityTime(new Date(), weather?.timezone)
  if (plan.mode === 'now') return cityNow
  if (plan.mode === 'afternoon') return `${cityNow.slice(0, 10)}T15:00`
  if (plan.mode === 'evening') return `${cityNow.slice(0, 10)}T18:30`
  if (plan.mode === 'tomorrow-morning') return addCalendarDays(cityNow, 1, 9, 0)
  return null
}

export function getWeatherForHour(weather, hourTime) {
  if (!weather?.hourly?.length || !hourTime) return weather
  const snapshot = typeof hourTime === 'string'
    ? weather.hourly.find(hour => hour.time === hourTime)
    : hourTime
  if (!snapshot) return weather

  const condition = snapshot.condition || weather.description
  return {
    ...weather,
    temp: Number.isFinite(snapshot.temp) ? snapshot.temp : weather.temp,
    feelsLike: Number.isFinite(snapshot.feelsLike) ? snapshot.feelsLike : weather.feelsLike,
    humidity: snapshot.humidity ?? weather.humidity,
    windSpeed: snapshot.windSpeed ?? weather.windSpeed,
    uvIndex: snapshot.uvIndex ?? weather.uvIndex,
    precipitationProbability: snapshot.precipitationProbability ?? weather.precipitationProbability,
    isRaining: /yağmur|çiseleme|fırtına/i.test(condition),
    isSnowing: /kar/i.test(condition),
    description: condition,
    plannedTime: snapshot.time
  }
}

export function getWeatherAtTime(weather, plan) {
  if (!weather?.hourly?.length || !plan) return weather
  const target = targetTimeForPlan(weather, plan)
  const targetValue = wallTimeValue(target)
  if (!Number.isFinite(targetValue)) return weather
  const snapshot = weather.hourly.reduce((closest, hour) => {
    const hourTime = wallTimeValue(hour.time)
    if (!Number.isFinite(hourTime)) return closest
    if (!closest) return { hour, distance: Math.abs(hourTime - targetValue) }
    const distance = Math.abs(hourTime - targetValue)
    return distance < closest.distance ? { hour, distance } : closest
  }, null)?.hour

  return snapshot ? getWeatherForHour(weather, snapshot) : weather
}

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
  const cacheKey = `${latitude}:${longitude}`
  const cached = weatherCache.get(cacheKey)
  if (cached && cached.expiresAt > Date.now()) {
    return { ...cached.value, city }
  }
  const url = new URL(FORECAST_URL)
  url.searchParams.set('latitude', String(latitude))
  url.searchParams.set('longitude', String(longitude))
  url.searchParams.set('current', 'temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,rain,snowfall,uv_index')
  url.searchParams.set('hourly', 'temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,precipitation_probability,weather_code,uv_index')
  url.searchParams.set('daily', 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,uv_index_max')
  url.searchParams.set('forecast_days', '7')
  url.searchParams.set('timezone', 'auto')
  const forecast = await getJson(url, fetchImpl)
  const current = forecast.current
  if (!current || !Number.isFinite(current.temperature_2m)) throw new Error('Hava durumu verisi eksik.')
  const mapped = weatherCondition(current.weather_code)
  const hourly = forecast.hourly?.time?.map((time, index) => ({
    time,
    temp: forecast.hourly.temperature_2m?.[index],
    feelsLike: forecast.hourly.apparent_temperature?.[index] ?? forecast.hourly.temperature_2m?.[index],
    humidity: forecast.hourly.relative_humidity_2m?.[index] ?? null,
    windSpeed: forecast.hourly.wind_speed_10m?.[index] ?? null,
    uvIndex: forecast.hourly.uv_index?.[index] ?? null,
    precipitationProbability: forecast.hourly.precipitation_probability?.[index] ?? 0,
    condition: weatherCondition(forecast.hourly.weather_code?.[index]).description
  })) ?? []
  const daily = forecast.daily?.time?.map((time, index) => ({
    time,
    maxTemp: forecast.daily.temperature_2m_max?.[index],
    minTemp: forecast.daily.temperature_2m_min?.[index],
    precipitationProbability: forecast.daily.precipitation_probability_max?.[index] ?? 0,
    uvIndex: forecast.daily.uv_index_max?.[index] ?? null,
    condition: weatherCondition(forecast.daily.weather_code?.[index]).description
  })) ?? []
  const result = {
    city,
    timezone: forecast.timezone ?? null,
    timezoneAbbreviation: forecast.timezone_abbreviation ?? null,
    temp: current.temperature_2m,
    feelsLike: current.apparent_temperature,
    humidity: current.relative_humidity_2m,
    windSpeed: current.wind_speed_10m,
    uvIndex: current.uv_index ?? null,
    precipitationProbability: hourly[0]?.precipitationProbability ?? 0,
    hourly,
    daily,
    ...mapped,
    isRaining: (current.rain ?? 0) > 0 || ['Rain', 'Drizzle', 'Thunderstorm'].includes(mapped.condition),
    isSnowing: (current.snowfall ?? 0) > 0 || mapped.condition === 'Snow'
  }
  weatherCache.set(cacheKey, { expiresAt: Date.now() + CACHE_TTL_MS, value: result })
  return result
}
