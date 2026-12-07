const DESTINATIONS = {
  Erzurum: { winter: ['Kayak', 'Kış yürüyüşü', 'Tarihi gezi'], summer: ['Şehir kültürü', 'Doğa yürüyüşü'] },
  Antalya: { winter: ['Tarih', 'Doğa yürüyüşü'], summer: ['Deniz', 'Plaj', 'Tekne turu'] },
  Muğla: { winter: ['Kıyı gezisi', 'Kültür turu'], summer: ['Deniz', 'Tekne turu', 'Yürüyüş'] },
  Kapadokya: { winter: ['Kış manzarası', 'Müze'], summer: ['Balon turu', 'Trekking'] },
  Bursa: { winter: ['Kayak', 'Kaplıca'], summer: ['Meyve bahçeleri', 'Göl gezisi'] },
  'Karadeniz yaylaları': { winter: ['Kar manzarası'], summer: ['Yayla', 'Doğa yürüyüşü', 'Göl gezisi'] }
}

export function getTurkeyDestinationSuggestion(city, season) {
  const destination = DESTINATIONS[city]
  if (!destination) throw new TypeError('Desteklenmeyen destinasyon.')
  if (!['winter', 'summer'].includes(season)) throw new TypeError('Geçerli sezon gerekli.')
  return {
    city,
    season,
    activities: destination[season]
  }
}

export function listTurkeyDestinations() {
  return Object.keys(DESTINATIONS)
}
