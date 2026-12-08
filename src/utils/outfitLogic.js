export function getOutfitSuggestion(weather) {
  const { temp, feelsLike, isRaining, isSnowing, windSpeed, uvIndex, precipitationProbability, wardrobe = [], weeklyForecast = [] } = weather
  if (!Number.isFinite(temp)) throw new TypeError('Geçerli sıcaklık gerekli.')
  const effectiveTemp = Number.isFinite(feelsLike) ? feelsLike : temp
  
  let outfit = {
    emoji: '👔',
    category: '',
    items: [],
    warnings: [],
    tip: ''
  }

  // Temperature based outfit
  if (effectiveTemp < 0) {
    outfit.emoji = '🧥'
    outfit.category = 'Çok Soğuk - Katmanlı Giyinin!'
    outfit.items = [
      { emoji: '🧥', text: 'Kalın kış montu' },
      { emoji: '🧣', text: 'Atkı ve bere' },
      { emoji: '🧤', text: 'Eldiven' },
      { emoji: '👖', text: 'Kalın pantolon veya termal' },
      { emoji: '👢', text: 'Kışlık bot' }
    ]
    outfit.tip = 'Katmanlı giyinin, içerde sıcak olabilir!'
  } else if (effectiveTemp >= 0 && effectiveTemp < 10) {
    outfit.emoji = '🧥'
    outfit.category = 'Soğuk - Mont Şart!'
    outfit.items = [
      { emoji: '🧥', text: 'Kalın mont veya kaban' },
      { emoji: '👕', text: 'Kazak veya sweatshirt' },
      { emoji: '👖', text: 'Pantolon' },
      { emoji: '👟', text: 'Kapalı ayakkabı' }
    ]
    outfit.tip = 'Üşümeyi sevmiyorsan yanında hafif bir kazak bulundur.'
  } else if (effectiveTemp >= 10 && effectiveTemp < 15) {
    outfit.emoji = '🧥'
    outfit.category = 'Serin - Hafif Ceket'
    outfit.items = [
      { emoji: '🧥', text: 'İnce ceket veya hırka' },
      { emoji: '👕', text: 'Uzun kollu tişört' },
      { emoji: '👖', text: 'Kot pantolon' },
      { emoji: '👟', text: 'Spor ayakkabı' }
    ]
    outfit.tip = 'Akşam serinleyebilir, yanında hafif bir şey bulundur.'
  } else if (effectiveTemp >= 15 && effectiveTemp < 20) {
    outfit.emoji = '👕'
    outfit.category = 'İlıman - Rahat Giyim'
    outfit.items = [
      { emoji: '👕', text: 'Sweatshirt veya gömlek' },
      { emoji: '👖', text: 'Kot pantolon veya kumaş pantolon' },
      { emoji: '👟', text: 'Rahat ayakkabı' }
    ]
    outfit.tip = 'İdeal hava! İstersen ince bir şey al yanına.'
  } else if (effectiveTemp >= 20 && effectiveTemp < 25) {
    outfit.emoji = '👕'
    outfit.category = 'Güzel - Hafif Kıyafetler'
    outfit.items = [
      { emoji: '👕', text: 'Tişört veya polo' },
      { emoji: '👖', text: 'Kot veya kumaş pantolon' },
      { emoji: '👟', text: 'Spor ayakkabı veya ayakkabı' }
    ]
    outfit.tip = 'Mükemmel hava! Rahat ne varsa giy.'
  } else if (effectiveTemp >= 25 && effectiveTemp < 30) {
    outfit.emoji = '🩳'
    outfit.category = 'Sıcak - Hafif Giyin'
    outfit.items = [
      { emoji: '👕', text: 'İnce tişört' },
      { emoji: '🩳', text: 'Şort veya ince pantolon' },
      { emoji: '👡', text: 'Sandalet veya hafif ayakkabı' },
      { emoji: '🧢', text: 'Şapka (opsiyonel)' }
    ]
    outfit.tip = 'Bol bol su iç ve güneşten korun!'
  } else {
    outfit.emoji = '🩳'
    outfit.category = 'Çok Sıcak - Minimalist Yaklaşım!'
    outfit.items = [
      { emoji: '👕', text: 'En ince tişört' },
      { emoji: '🩳', text: 'Şort' },
      { emoji: '👡', text: 'Terlik veya sandalet' },
      { emoji: '🧢', text: 'Şapka (zorunlu!)' },
      { emoji: '🕶️', text: 'Güneş gözlüğü' }
    ]
    outfit.warnings.push('⚠️ Çok sıcak! Mümkünse dışarı çıkma.')
    outfit.tip = 'Güneş kremi kullan ve bol su iç!'
  }

  // Weather condition warnings
  if (isRaining) {
    outfit.warnings.push('☂️ Yağmur var! Şemsiye veya yağmurluk al.')
    outfit.items.push({ emoji: '☂️', text: 'Şemsiye veya yağmurluk' })
  }

  if (isSnowing) {
    outfit.warnings.push('❄️ Kar yağıyor! Su geçirmez ayakkabı giy.')
    outfit.items.push({ emoji: '👢', text: 'Su geçirmez bot' })
  }

  if (windSpeed > 20) {
    outfit.warnings.push('💨 Rüzgar çok kuvvetli! Rüzgarlık giy.')
    if (!outfit.items.find(item => item.text.includes('Rüzgarlık'))) {
      outfit.items.push({ emoji: '🧥', text: 'Rüzgarlık' })
    }
  }

  if (uvIndex >= 6) {
    outfit.warnings.push('☀️ UV seviyesi yüksek! Güneş kremi ve güneş gözlüğü kullan.')
    if (!outfit.items.find(item => item.text.includes('Güneş'))) {
      outfit.items.push({ emoji: '🕶️', text: 'Güneş kremi ve güneş gözlüğü' })
    }
  }

  if ((precipitationProbability ?? 0) >= 60) {
    outfit.warnings.push('🌧️ Yağış olasılığı yüksek! Yanına şemsiye almayı düşün.')
  }

  const wardrobeLabels = {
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
    sapka: 'Şapka'
  }
  const owned = new Set(wardrobe)
  outfit.wardrobeAlternatives = []
  if (effectiveTemp < 10) {
    if (owned.has('kazak') && owned.has('pantolon')) {
      outfit.wardrobeAlternatives.push('Gardırobundaki kazak ve pantolonla katman oluşturabilirsin.')
    } else if (owned.has('kazak')) {
      outfit.wardrobeAlternatives.push('Kazağını montunun altına iç katman olarak giyebilirsin.')
    } else if (owned.has('pantolon')) {
      outfit.wardrobeAlternatives.push('Gardırobundaki pantolonu alt katmanda kullanabilirsin.')
    }
    if (owned.has('mont')) outfit.wardrobeAlternatives.push('Montunu dış katman olarak kullanabilirsin.')
  } else if (effectiveTemp < 20) {
    if (owned.has('kazak')) outfit.wardrobeAlternatives.push('Kazak, bu serin havada rahat bir iç katman olabilir.')
    if (owned.has('hirka')) outfit.wardrobeAlternatives.push('Hırkanı ince ceket yerine kullanabilirsin.')
    if (owned.has('ceket')) outfit.wardrobeAlternatives.push('İnce ceketinle iç katmanı düzenleyebilirsin.')
  } else {
    if (owned.has('tisort')) outfit.wardrobeAlternatives.push('Gardırobundaki tişörtü hafif giyinmek için kullanabilirsin.')
    if (owned.has('gomlek') && owned.has('pantolon')) {
      outfit.wardrobeAlternatives.push('Gömleğini gardırobundaki pantolonla tamamlayabilirsin.')
    } else if (owned.has('gomlek')) {
      outfit.wardrobeAlternatives.push('Gömleğini hafif bir dış katman olarak kullanabilirsin.')
    }
  }
  if (isRaining && owned.has('semsiye')) outfit.wardrobeAlternatives.push('Şemsiye gardırobunda mevcut.')
  if (isRaining && owned.has('yagmurluk')) outfit.wardrobeAlternatives.push('Yağmurluğunu dış katman olarak kullanabilirsin.')
  if (isSnowing && owned.has('bot')) outfit.wardrobeAlternatives.push('Su geçirmez botun bu hava için uygun.')

  outfit.weeklyOutfits = weeklyForecast.map(day => {
    const dayTemp = Number.isFinite(day.minTemp) && Number.isFinite(day.maxTemp)
      ? (day.minTemp + day.maxTemp) / 2
      : temp
    if (dayTemp < 10) return { label: 'Kalın mont ve katman', detail: 'Mont, kazak ve kapalı ayakkabı' }
    if (dayTemp < 15) return { label: 'Hafif ceketli hazırlık', detail: 'İnce ceket, uzun kollu üst' }
    if (dayTemp < 20) return { label: 'Hırka veya gömlek', detail: 'Katmanlanabilir hafif üst' }
    if (dayTemp < 25) return { label: 'Hafif günlük kıyafet', detail: 'Tişört ve rahat pantolon' }
    return { label: 'Serin ve hafif seçim', detail: 'İnce üst ve şort' }
  })

  return outfit
}
