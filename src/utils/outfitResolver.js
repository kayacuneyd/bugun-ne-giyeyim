export function resolveOutfit(hour = {}, mode = 'city', activity = 'daily') {
  const temp = Number.isFinite(Number(hour.temp)) ? Number(hour.temp) : 20
  const feelsLike = Number.isFinite(Number(hour.feelsLike)) ? Number(hour.feelsLike) : temp
  const rain = Number(hour.precipitationProbability ?? 0) >= 55
  const uv = Number(hour.uvIndex ?? 0)
  const effectiveTemp = feelsLike

  let outfit
  if (effectiveTemp <= 5) {
    outfit = {
      level: 'cold',
      top: 'Kalın mont',
      bottom: 'Uzun pantolon',
      footwear: 'Kışlık bot',
      accessories: rain ? ['Bere', 'Atkı', 'Şemsiye'] : ['Bere', 'Atkı'],
      outerColor: '#26352e',
      bottomColor: '#35443d',
      footwearColor: '#2d2d29'
    }
  } else if (effectiveTemp <= 16) {
    outfit = {
      level: 'cool',
      top: 'Ceket veya kazak',
      bottom: 'Uzun pantolon',
      footwear: 'Kapalı ayakkabı',
      accessories: rain ? ['Yağmurluk', 'Şemsiye'] : (uv >= 6 ? ['Güneş gözlüğü'] : []),
      outerColor: '#64766d',
      bottomColor: '#53645c',
      footwearColor: '#3d4843'
    }
  } else if (effectiveTemp <= 26) {
    outfit = {
      level: 'mild',
      top: 'Uzun veya kısa kollu üst',
      bottom: 'Hafif pantolon',
      footwear: 'Spor ayakkabı',
      accessories: rain ? ['Şemsiye'] : (uv >= 6 ? ['Şapka', 'Güneş gözlüğü'] : []),
      outerColor: '#6f9581',
      bottomColor: '#77917f',
      footwearColor: '#edf3f0'
    }
  } else {
    outfit = {
      level: 'hot',
      top: mode === 'beach' ? 'Deniz üstü' : 'İnce tişört',
      bottom: mode === 'beach' ? 'Mayo / bikini' : 'Şort',
      footwear: mode === 'beach' ? 'Sandalet' : 'Hafif ayakkabı',
      accessories: ['Şapka', 'Güneş gözlüğü'],
      outerColor: '#79a88d',
      bottomColor: mode === 'beach' ? '#d9b36b' : '#91a893',
      footwearColor: '#d9b36b'
    }
  }

  if (rain && !outfit.accessories.includes('Şemsiye') && !outfit.accessories.includes('Yağmurluk')) {
    outfit.accessories = [...outfit.accessories, 'Şemsiye']
  }
  if (activity === 'work') {
    if (outfit.level === 'hot') {
      outfit.top = 'İnce gömlek'
      outfit.bottom = 'Kumaş pantolon'
    }
    outfit.topLayer = 'shirt'
    outfit.bottomLayer = 'trousers'
    outfit.footwearLayer = 'formal-shoes'
  }
  if (activity === 'sport') {
    outfit.top = outfit.level === 'cold' ? 'Termal üst ve rüzgarlık' : 'Nefes alabilen spor üst'
    outfit.footwear = outfit.level === 'cold' ? 'Su geçirmez spor botu' : 'Spor ayakkabı'
    outfit.topLayer = outfit.level === 'cold' ? 'thermal-windbreaker' : 'sport-shirt'
    outfit.bottomLayer = outfit.level === 'hot' ? 'sport-shorts' : 'running-pants'
    outfit.footwearLayer = outfit.level === 'cold' ? 'trail-boots' : 'running-shoes'
  }
  if (activity === 'night') {
    outfit.accessories = [...new Set([...outfit.accessories, 'İnce dış katman'])]
    outfit.topLayer = 'evening-layer'
    outfit.bottomLayer = 'dark-trousers'
    outfit.footwearLayer = 'smart-shoes'
  }
  if (activity === 'walk') {
    outfit.topLayer = 'casual-layer'
    outfit.bottomLayer = outfit.level === 'hot' ? 'casual-shorts' : 'casual-trousers'
    outfit.footwearLayer = 'sneakers'
  }
  if (activity === 'daily') {
    outfit.topLayer = outfit.level === 'cold' ? 'coat' : outfit.level === 'cool' ? 'jacket' : 'casual-top'
    outfit.bottomLayer = outfit.level === 'hot' ? 'shorts' : 'trousers'
    outfit.footwearLayer = outfit.level === 'cold' ? 'winter-boots' : outfit.level === 'hot' ? 'light-shoes' : 'closed-shoes'
  }
  return outfit
}
