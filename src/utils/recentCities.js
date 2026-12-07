export function addRecentCity(cities, city) {
  const normalized = String(city ?? '').trim()
  if (!normalized) return Array.isArray(cities) ? cities : []
  const safeCities = Array.isArray(cities) ? cities : []
  return [normalized, ...safeCities.filter(item => item.toLocaleLowerCase('tr') !== normalized.toLocaleLowerCase('tr'))].slice(0, 5)
}

export function removeRecentCity(cities, city) {
  const normalized = String(city ?? '').trim()
  return (Array.isArray(cities) ? cities : []).filter(item => item !== normalized)
}

export function clearRecentCities() {
  return []
}
