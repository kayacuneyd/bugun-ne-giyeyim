export function getRoadWarning(weather) {
  const effectiveTemp = Number.isFinite(weather.feelsLike) ? weather.feelsLike : weather.temp
  if (effectiveTemp <= 2 && (weather.isRaining || weather.isSnowing)) {
    return {
      risk: 'high',
      message: 'Yollarda buzlanma ve kayganlık olabilir. Yola çıkmadan önce resmî yol durumu bilgilerini kontrol edin.'
    }
  }
  if (weather.isSnowing || (effectiveTemp <= 0 && weather.isRaining)) {
    return {
      risk: 'high',
      message: 'Karla veya buzla ıslanmış yollar olabilir. Gereksiz yolculuklardan kaçının.'
    }
  }
  if ((weather.windSpeed ?? 0) > 45) {
    return {
      risk: 'medium',
      message: 'Kuvvetli rüzgar sürüşü etkileyebilir; köprü ve açık yolları kontrol edin.'
    }
  }
  if ((weather.windSpeed ?? 0) > 20 || weather.isRaining) {
    return {
      risk: 'medium',
      message: 'Yağışlı veya rüzgarlı hava sürüşü zorlaştırabilir.'
    }
  }
  return { risk: 'low', message: 'Mevcut hava bilgisine göre olağan sürüş önlemleri yeterli görünüyor.' }
}
