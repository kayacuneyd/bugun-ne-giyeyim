export function createNotificationPreference({ email, frequency = 'daily', consent = false }) {
  if (!consent) throw new TypeError('Açık izin gerekli.')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email ?? '').trim())) {
    throw new TypeError('Geçerli bir e-posta adresi gerekli.')
  }
  if (!['daily', 'weekly'].includes(frequency)) throw new TypeError('Geçerli bildirim sıklığı gerekli.')
  return {
    email: email.trim(),
    frequency,
    consent: true,
    status: 'active'
  }
}
