export const OUTFIT_FEEDBACK_KEY = 'outfitFeedback'

export const OUTFIT_FEEDBACK_REASONS = [
  'too_cold',
  'too_warm',
  'not_in_wardrobe',
  'style',
  'other'
]

export function createOutfitFeedback({ rating, reason = '', city, temp, activity, planningTime }) {
  if (!['helpful', 'not-helpful'].includes(rating)) {
    throw new TypeError('Geçerli bir öneri değerlendirmesi gerekli.')
  }
  if (reason && !OUTFIT_FEEDBACK_REASONS.includes(reason)) {
    throw new TypeError('Geçerli bir geri bildirim nedeni gerekli.')
  }
  if (typeof city !== 'string' || !city.trim()) {
    throw new TypeError('Geri bildirim için şehir bilgisi gerekli.')
  }

  return {
    rating,
    reason,
    city: city.trim(),
    temp: Number.isFinite(temp) ? temp : null,
    activity,
    planningTime,
    createdAt: new Date().toISOString()
  }
}

export function persistOutfitFeedback(storage, feedback) {
  const saved = storage.getItem(OUTFIT_FEEDBACK_KEY)
  const entries = saved ? JSON.parse(saved) : []
  if (!Array.isArray(entries)) {
    throw new TypeError('Kaydedilmiş geri bildirim verisi geçersiz.')
  }

  storage.setItem(OUTFIT_FEEDBACK_KEY, JSON.stringify([...entries, feedback].slice(-50)))
}
