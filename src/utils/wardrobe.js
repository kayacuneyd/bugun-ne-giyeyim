const CATALOG = {
  mont: 'Mont',
  kazak: 'Kazak',
  hirka: 'Hırka',
  ceket: 'İnce ceket',
  tisort: 'Tişört',
  gomlek: 'Gömlek',
  pantolon: 'Pantolon',
  sort: 'Şort',
  ayakkabi: 'Kapalı ayakkabı',
  bot: 'Su geçirmez bot',
  semsiye: 'Şemsiye',
  yagmurluk: 'Yağmurluk',
  sapka: 'Şapka',
  gozluk: 'Güneş gözlüğü'
}

export function matchWardrobe(weather) {
  const wardrobe = new Set(weather.wardrobe ?? [])
  const effectiveTemp = Number.isFinite(weather.feelsLike) ? weather.feelsLike : weather.temp
  const required = []

  if (effectiveTemp < 10) required.push('mont', 'kazak', 'pantolon', 'ayakkabi')
  else if (effectiveTemp < 15) required.push('ceket', 'pantolon', 'ayakkabi')
  else if (effectiveTemp < 20) required.push('hirka', 'pantolon')
  else if (effectiveTemp < 25) required.push('tisort', 'pantolon')
  else required.push('tisort', 'sort')

  if (weather.isRaining) required.push('semsiye', 'yagmurluk')
  if (weather.isSnowing) required.push('bot')

  const matched = required.filter(key => wardrobe.has(key)).map(key => CATALOG[key])
  const missing = required.filter(key => !wardrobe.has(key)).map(key => CATALOG[key])
  return { required: required.map(key => CATALOG[key]), matched, missing }
}

export function buildWardrobeWarning(match) {
  if (!match.missing.length) return 'Gardırobunuzdaki uygun parçalar öneriye dahil edildi.'
  return `Gardırobunuzda eksik olan parçalar: ${match.missing.join(', ')}.`
}
