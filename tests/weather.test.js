import test from 'node:test'
import assert from 'node:assert/strict'
import { getOutfitSuggestion } from '../src/utils/outfitLogic.js'
import { clearWeatherCache, fetchWeatherData, getWeatherAtTime, getWeatherForHour, weatherCondition } from '../src/services/weather.js'
import { matchWardrobe, buildWardrobeWarning } from '../src/utils/wardrobe.js'
import { getRoadWarning } from '../src/utils/travelSafety.js'
import { getTurkeyDestinationSuggestion } from '../src/utils/travelDestinations.js'
import { addRecentCity, removeRecentCity, clearRecentCities } from '../src/utils/recentCities.js'
import { createNotificationPreference } from '../src/utils/notificationPreference.js'
import { createOutfitFeedback, OUTFIT_FEEDBACK_KEY, persistOutfitFeedback } from '../src/utils/outfitFeedback.js'
import { resolveOutfit } from '../src/utils/outfitResolver.js'
import { ref } from 'vue'
import { useOutfitResolver } from '../src/composables/useOutfitResolver.js'

const response = body => ({ ok: true, json: async () => body })

test('temperature boundaries produce distinct recommendations', () => {
  const cold = getOutfitSuggestion({ temp: -1 })
  const warm = getOutfitSuggestion({ temp: 25 })
  assert.notEqual(cold.category, warm.category)
  assert.throws(() => getOutfitSuggestion({ temp: NaN }), TypeError)
})

test('rain and snow add protective items', () => {
  const outfit = getOutfitSuggestion({ temp: 3, isRaining: true, isSnowing: true, windSpeed: 30 })
  assert.equal(outfit.warnings.length, 3)
  assert.ok(outfit.items.some(x => x.text.includes('Şemsiye')))
})

test('WMO codes map to user-facing conditions', () => {
  assert.equal(weatherCondition(0).condition, 'Clear')
  assert.equal(weatherCondition(61).condition, 'Rain')
  assert.equal(weatherCondition(75).condition, 'Snow')
})

test('city search loads weather without an API key', async () => {
  const calls = []
  const mockFetch = async url => {
    calls.push(String(url))
    return response(calls.length === 1
      ? { results: [{ name: 'Berlin', latitude: 52.52, longitude: 13.41 }] }
      : { current: { temperature_2m: 8, apparent_temperature: 6, relative_humidity_2m: 75, wind_speed_10m: 12, weather_code: 61, rain: 1, snowfall: 0 } })
  }
  const data = await fetchWeatherData('Berlin', mockFetch)
  assert.equal(data.city, 'Berlin')
  assert.equal(data.temp, 8)
  assert.equal(data.isRaining, true)
  assert.equal(calls.length, 2)
})

test('missing city gives a useful error', async () => {
  await assert.rejects(fetchWeatherData('Imaginary City', async () => response({ results: [] })), { code: 'CITY_NOT_FOUND' })
})

test('invalid coordinates are rejected before network access', async () => {
  await assert.rejects(fetchWeatherData({ lat: 100, lon: 13 }, () => { throw Error('should not fetch') }), TypeError)
})

test('city search returns hourly and daily forecast data', async () => {
  clearWeatherCache()
  let calls = 0
  const mockFetch = async url => {
    calls++
    return response(calls === 1
      ? { results: [{ name: 'Berlin', latitude: 52.52, longitude: 13.41 }] }
      : {
          current: { temperature_2m: 18, apparent_temperature: 17, relative_humidity_2m: 60, wind_speed_10m: 10, weather_code: 2, rain: 0, snowfall: 0, uv_index: 4 },
          hourly: {
            time: ['2026-12-07T15:00', '2026-12-07T16:00'],
            temperature_2m: [18, 17],
            precipitation_probability: [20, 40],
            weather_code: [2, 61]
          },
          daily: {
            time: ['2026-12-07'],
            temperature_2m_max: [20],
            temperature_2m_min: [12],
            precipitation_probability_max: [40],
            weather_code: [61],
            uv_index_max: [4]
          }
        })
  }

  const data = await fetchWeatherData('Berlin', mockFetch)

  assert.equal(data.hourly.length, 2)
  assert.equal(data.hourly[1].precipitationProbability, 40)
  assert.equal(data.daily[0].maxTemp, 20)
  assert.equal(data.daily[0].uvIndex, 4)
  assert.equal(data.uvIndex, 4)
})

test('planned time uses the closest hourly weather snapshot', () => {
  const weather = {
    temp: 20,
    feelsLike: 21,
    precipitationProbability: 10,
    hourly: [
      { time: '2026-12-07T17:00', temp: 18, feelsLike: 16, humidity: 68, windSpeed: 12, uvIndex: 3, precipitationProbability: 30, condition: 'Açık' },
      { time: '2026-12-07T19:00', temp: 14, feelsLike: 11, humidity: 82, windSpeed: 19, uvIndex: 1, precipitationProbability: 70, condition: 'Yağmurlu' }
    ]
  }
  const planned = getWeatherAtTime(weather, { mode: 'evening', dateTime: null })
  assert.equal(planned.temp, 14)
  assert.equal(planned.feelsLike, 11)
  assert.equal(planned.humidity, 82)
  assert.equal(planned.windSpeed, 19)
  assert.equal(planned.uvIndex, 1)
  assert.equal(planned.precipitationProbability, 70)
  assert.equal(planned.isRaining, true)
})

test('selected hour produces one consistent weather snapshot', () => {
  const weather = {
    temp: 20,
    feelsLike: 21,
    description: 'Açık',
    hourly: [
      { time: '2026-12-08T17:00', temp: 12, feelsLike: 9, humidity: 80, windSpeed: 24, uvIndex: 2, precipitationProbability: 75, condition: 'Yağmurlu' },
      { time: '2026-12-08T18:00', temp: 15, feelsLike: 14, humidity: 60, windSpeed: 8, uvIndex: 1, precipitationProbability: 10, condition: 'Açık' }
    ]
  }
  const selected = getWeatherForHour(weather, '2026-12-08T17:00')
  assert.equal(selected.temp, 12)
  assert.equal(selected.feelsLike, 9)
  assert.equal(selected.windSpeed, 24)
  assert.equal(selected.precipitationProbability, 75)
  assert.equal(selected.isRaining, true)
  assert.equal(selected.plannedTime, '2026-12-08T17:00')
})

test('outfit resolver changes full-body layers consistently', () => {
  const cold = resolveOutfit({ temp: 2, feelsLike: 0, precipitationProbability: 20 })
  const mild = resolveOutfit({ temp: 20, feelsLike: 19, precipitationProbability: 10 })
  const beach = resolveOutfit({ temp: 31, feelsLike: 33, precipitationProbability: 5 }, 'beach')
  assert.equal(cold.level, 'cold')
  assert.equal(cold.footwear, 'Kışlık bot')
  assert.equal(mild.level, 'mild')
  assert.equal(mild.bottom, 'Hafif pantolon')
  assert.equal(beach.level, 'hot')
  assert.equal(beach.bottom, 'Mayo / bikini')
  assert.ok(beach.accessories.includes('Güneş gözlüğü'))
})

test('transparent outfit resolver selects gender-specific PNG assets', () => {
  const weather = ref({ feelsLike: 2, precipitationProbability: 20 })
  const options = ref({ gender: 'female', beachMode: false })
  const outfit = useOutfitResolver(weather, options)
  assert.equal(outfit.value.key, 'freezing')
  assert.equal(outfit.value.image, '/bugun-ne-giyeyim/outfits/transparent/freezing-female.png')
  weather.value = { feelsLike: 34, precipitationProbability: 0 }
  assert.equal(outfit.value.key, 'beach')
  assert.equal(outfit.value.image, '/bugun-ne-giyeyim/outfits/transparent/beach-female.png')
})

test('activity choices adapt outfit without changing weather rules', () => {
  const work = resolveOutfit({ temp: 29, feelsLike: 30, precipitationProbability: 10 }, 'city', 'work')
  const sport = resolveOutfit({ temp: 8, feelsLike: 7, precipitationProbability: 20 }, 'city', 'sport')
  assert.equal(work.top, 'İnce gömlek')
  assert.equal(work.bottom, 'Kumaş pantolon')
  assert.match(sport.top, /Termal|spor/i)
  assert.equal(sport.footwear, 'Spor ayakkabı')
  assert.equal(sport.topLayer, 'sport-shirt')
  assert.equal(sport.bottomLayer, 'running-pants')
  assert.equal(sport.footwearLayer, 'running-shoes')
})

test('high UV and high rain probability add practical precautions', () => {
  const outfit = getOutfitSuggestion({ temp: 28, feelsLike: 31, isRaining: false, isSnowing: false, windSpeed: 8, uvIndex: 8, precipitationProbability: 70 })
  assert.ok(outfit.items.some(item => item.text.includes('Güneş')))
  assert.ok(outfit.warnings.some(warning => warning.includes('Yağış')))
  assert.ok(outfit.warnings.some(warning => warning.includes('UV')))
})

test('wardrobe matches available cold-weather essentials', () => {
  const result = matchWardrobe({
    temp: 4,
    feelsLike: 2,
    isRaining: true,
    isSnowing: false,
    wardrobe: ['mont', 'kazak', 'sisme-yerine']
  })
  assert.equal(result.matched[0], 'Mont')
  assert.ok(result.missing.length > 0)
  assert.ok(buildWardrobeWarning(result).includes('eksik'))
})

test('recent cities are unique and can be removed or cleared', () => {
  let cities = addRecentCity([], 'Berlin')
  cities = addRecentCity(cities, 'Istanbul')
  cities = addRecentCity(cities, 'Berlin')
  assert.deepEqual(cities, ['Berlin', 'Istanbul'])
  assert.deepEqual(removeRecentCity(cities, 'Istanbul'), ['Berlin'])
  assert.deepEqual(clearRecentCities(), [])
})

test('road warnings reflect hazardous weather without overstating facts', () => {
  assert.equal(getRoadWarning({ temp: 1, feelsLike: -2, isRaining: true }).risk, 'high')
  assert.match(getRoadWarning({ temp: 1, feelsLike: -2, isRaining: true }).message, /buzlanma/)
  assert.equal(getRoadWarning({ temp: 24, isRaining: false, windSpeed: 8 }).risk, 'low')
})

test('Turkey destination suggestions distinguish winter and summer trips', () => {
  const winter = getTurkeyDestinationSuggestion('Erzurum', 'winter')
  const summer = getTurkeyDestinationSuggestion('Antalya', 'summer')
  const autumn = getTurkeyDestinationSuggestion('Kapadokya', 'autumn')
  assert.ok(winter.activities.includes('Kayak'))
  assert.equal(summer.activities.includes('Deniz'), true)
  assert.ok(autumn.activities.includes('Sonbahar manzarası'))
})

test('notification preference stores explicit consent and unsubscribe state', () => {
  const preference = createNotificationPreference({
    email: 'person@example.com',
    frequency: 'daily',
    consent: true
  })
  assert.equal(preference.status, 'active')
  assert.equal(preference.consent, true)
  assert.throws(() => createNotificationPreference({ email: 'invalid', consent: true }), TypeError)
})

test('outfit feedback is validated and persisted locally', () => {
  const values = new Map()
  const storage = {
    getItem: key => values.get(key) || null,
    setItem: (key, value) => values.set(key, value)
  }
  const feedback = createOutfitFeedback({
    rating: 'not-helpful',
    reason: 'not_in_wardrobe',
    city: 'Ankara',
    temp: 8,
    activity: 'daily',
    planningTime: 'evening'
  })

  persistOutfitFeedback(storage, feedback)

  assert.deepEqual(JSON.parse(values.get(OUTFIT_FEEDBACK_KEY)), [feedback])
  assert.throws(() => createOutfitFeedback({
    rating: 'unknown',
    city: 'Ankara',
    temp: 8,
    activity: 'daily',
    planningTime: 'evening'
  }), TypeError)
})

test('wardrobe creates outfit alternatives from owned clothes', () => {
  const outfit = getOutfitSuggestion({ temp: 14, feelsLike: 12, isRaining: true, isSnowing: false, windSpeed: 10, wardrobe: ['kazak', 'pantolon', 'ayakkabi', 'semsiye'] })
  assert.equal(outfit.category, 'Serin - Hafif Ceket')
  assert.ok(outfit.wardrobeAlternatives.some(item => item.includes('Kazak')))
  assert.ok(outfit.wardrobeAlternatives.some(item => item.includes('Şemsiye')))
})

test('wardrobe alternatives do not assume unowned clothing', () => {
  const outfit = getOutfitSuggestion({ temp: 4, feelsLike: 2, wardrobe: ['kazak'] })
  assert.ok(outfit.wardrobeAlternatives.some(item => item.includes('Kazağını montunun altına')))
  assert.ok(!outfit.wardrobeAlternatives.some(item => item.includes('pantolonla')))
})

test('weekly forecast is converted to practical outfit summary', () => {
  const summary = getOutfitSuggestion({ temp: 18, feelsLike: 18, isRaining: false, isSnowing: false, windSpeed: 8, weeklyForecast: [
    { maxTemp: 8, minTemp: 3 },
    { maxTemp: 16, minTemp: 9 }
  ] })
  assert.ok(summary.weeklyOutfits.length === 2)
  assert.match(summary.weeklyOutfits[0].label, /Mont|Kalın|Ceket/)
  assert.match(summary.weeklyOutfits[1].label, /Hafif|Hırka|Gömlek/)
})
