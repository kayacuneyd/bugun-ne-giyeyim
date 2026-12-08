import { computed } from 'vue'

export function useOutfitResolver(weatherRef, optionsRef) {
  return computed(() => {
    const weather = weatherRef.value || {}
    const options = optionsRef?.value || {}
    const apparentTemp = Number.isFinite(Number(weather.feelsLike ?? weather.temp))
      ? Number(weather.feelsLike ?? weather.temp)
      : 15
    const precipProb = Number(weather.precipitationProbability ?? 0)
    const gender = options.gender === 'female' ? 'female' : 'male'
    const beachMode = options.beachMode === true
    const suffix = gender === 'female' ? 'female' : 'male'
    const hasRain = precipProb >= 50

    if (beachMode || apparentTemp >= 30) {
      return {
        key: 'beach',
        title: 'Plaj ve Sicak Hava Kombini',
        summary: 'Deniz şortu veya mayo, güneş gözlüğü ve terlik',
        image: `/bugun-ne-giyeyim/outfits/transparent/beach-${suffix}.png`,
        rainAlert: false
      }
    }
    if (apparentTemp <= 5) {
      return {
        key: 'freezing',
        title: 'Kislik Koruma',
        summary: 'Kalın mont, bere, atkı, pantolon ve bot',
        image: `/bugun-ne-giyeyim/outfits/transparent/freezing-${suffix}.png`,
        rainAlert: hasRain
      }
    }
    if (apparentTemp <= 16) {
      return {
        key: 'mild',
        title: 'Katmanlı Mevsim Geçişi',
        summary: hasRain
          ? 'Ceket, kazak, pantolon ve şemsiye veya yağmurluk'
          : 'Ceket, ince kazak, pantolon ve kapalı ayakkabı',
        image: `/bugun-ne-giyeyim/outfits/transparent/mild-${suffix}.png`,
        rainAlert: hasRain
      }
    }
    return {
      key: 'warm',
      title: 'Hafif Gunluk Kombin',
      summary: hasRain
        ? 'Tişört, şort ve yanına hafif yağmurluk'
        : 'Tişört, şort ve spor ayakkabı',
      image: `/bugun-ne-giyeyim/outfits/transparent/warm-${suffix}.png`,
      rainAlert: hasRain
    }
  })
}
