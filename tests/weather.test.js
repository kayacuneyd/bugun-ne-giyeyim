import test from 'node:test'
import assert from 'node:assert/strict'
import { getOutfitSuggestion } from '../src/utils/outfitLogic.js'
import { fetchWeatherData, weatherCondition } from '../src/services/weather.js'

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
