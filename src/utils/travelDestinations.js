const DESTINATIONS = {
  Erzurum: { winter: ['Kayak', 'Kış yürüyüşü', 'Tarihi gezi'], autumn: ['Sonbahar yürüyüşü', 'Tarihi gezi'], summer: ['Şehir kültürü', 'Doğa yürüyüşü'] },
  Antalya: { winter: ['Tarih', 'Doğa yürüyüşü'], autumn: ['Kültür gezisi', 'Kıyı yürüyüşü'], summer: ['Deniz', 'Plaj', 'Tekne turu'] },
  Muğla: { winter: ['Kıyı gezisi', 'Kültür turu'], autumn: ['Sessiz koylar', 'Yürüyüş'], summer: ['Deniz', 'Tekne turu', 'Yürüyüş'] },
  Kapadokya: { winter: ['Kış manzarası', 'Müze'], autumn: ['Balon turu', 'Sonbahar manzarası'], summer: ['Balon turu', 'Trekking'] },
  Bursa: { winter: ['Kayak', 'Kaplıca'], autumn: ['Kaplıca', 'Sonbahar manzarası'], summer: ['Meyve bahçeleri', 'Göl gezisi'] },
  'Karadeniz yaylaları': { winter: ['Kar manzarası'], autumn: ['Sonbahar yaylası', 'Göl gezisi'], summer: ['Yayla', 'Doğa yürüyüşü', 'Göl gezisi'] }
}

export function getTurkeyDestinationSuggestion(city, season) {
  const destination = DESTINATIONS[city]
  if (!destination) throw new TypeError('Desteklenmeyen destinasyon.')
  if (!['winter', 'summer', 'autumn'].includes(season)) throw new TypeError('Geçerli sezon gerekli.')
  return {
    city,
    season,
    activities: destination[season]
  }
}

export function listTurkeyDestinations() {
  return Object.keys(DESTINATIONS)
}
