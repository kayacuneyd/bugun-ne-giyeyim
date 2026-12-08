<script setup>
import { computed, ref } from 'vue'
import { Palmtree, Snowflake, Leaf, X, Compass, ArrowRight } from '@lucide/vue'
import { listTurkeyDestinations, getTurkeyDestinationSuggestion } from '../utils/travelDestinations'

const props = defineProps({
  weather: Object
})

const open = ref(false)
const city = ref('Antalya')
const month = new Date().getMonth()
const selectedMonth = ref(month)
const season = ref(month >= 4 && month <= 9 ? 'summer' : 'winter')
const months = ['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık']

const selectMonth = index => {
  selectedMonth.value = index
  if ([5, 6, 7, 8].includes(index)) season.value = 'summer'
  else if ([9, 10, 3, 4].includes(index)) season.value = 'autumn'
  else season.value = 'winter'
}
const destinations = listTurkeyDestinations()
const suggestion = computed(() => getTurkeyDestinationSuggestion(city.value, season.value))

const destinationMeta = {
  Antalya: { eyebrow: 'Akdeniz', detail: 'Denizle yürüyüşün buluştuğu günler' },
  Muğla: { eyebrow: 'Ege kıyısı', detail: 'Koyu doğa ve sakin koylar' },
  Erzurum: { eyebrow: 'Doğu Anadolu', detail: 'Kar, kış sporları ve yüksek rakım' },
  Kapadokya: { eyebrow: 'İç Anadolu', detail: 'Peribacaları ve sıcak hava balonları' },
  Bursa: { eyebrow: 'Marmara', detail: 'Kaplıca, dağ ve tarihi sokaklar' },
  'Karadeniz yaylaları': { eyebrow: 'Karadeniz', detail: 'Yayla yolları ve sisli manzaralar' }
}

const bubbleCopy = computed(() => {
  const temp = props.weather?.temp
  if (season.value === 'winter') {
    if (Number.isFinite(temp) && temp <= 10) return 'Bu soğuk günlerde bir kaçış istersin mi?'
    return 'Kışın güzelliğini nerede yaşamak istersin?'
  }
  if (Number.isFinite(temp) && temp >= 28) return 'Sıcaktan uzak, güzel bir rota mı arıyorsun?'
  return 'Sonbahar veya yaz havası için nerede mola verelim?'
})

const drawerCopy = computed(() => {
  if (season.value === 'summer') {
    return 'Bu dönemde deniz ve güneş seni bekliyor. Türkiye’de en iyi kaçış hangisi?'
  }
  return 'Serin günlerde sıcak bir mola, kar manzarası ya da tarihi sokaklar arasında seçim yap.'
})
</script>

<template>
  <Teleport to="body">
    <button
      type="button"
      class="travel-bubble"
      :aria-expanded="open"
      aria-label="Türkiye tatil rehberini aç"
      @click="open = true"
    >
      <span class="bubble-icon"><Compass :size="20" /></span>
      <span>
        <small>Türkiye tatil rehberi</small>
        <strong>{{ bubbleCopy }}</strong>
      </span>
    </button>

    <transition name="drawer">
      <div v-if="open" class="drawer-backdrop" @click.self="open = false">
        <aside class="travel-drawer" role="dialog" aria-modal="true" aria-label="Türkiye tatil rehberi">
          <header class="drawer-header">
            <div>
              <p class="kicker">Türkiye tatil rehberi</p>
              <h2>Nereye kaçmak istersin?</h2>
            </div>
            <button type="button" class="close-button" aria-label="Kapat" @click="open = false">
              <X :size="19" />
            </button>
          </header>

          <p class="drawer-copy">{{ drawerCopy }}</p>

          <div class="month-picker" aria-label="Ay seç">
            <button
              v-for="(monthName, index) in months"
              :key="monthName"
              type="button"
              :class="{ active: selectedMonth === index }"
              @click="selectMonth(index)"
            >
              {{ monthName }}
            </button>
          </div>

          <nav class="season-tabs" aria-label="Tatil mevsimi">
            <button type="button" :class="{ active: season === 'summer' }" @click="season = 'summer'">
              <Palmtree :size="15" /> Yaz / deniz
            </button>
            <button type="button" :class="{ active: season === 'winter' }" @click="season = 'winter'">
              <Snowflake :size="15" /> Kış / iç kaçış
            </button>
            <button type="button" :class="{ active: season === 'autumn' }" @click="season = 'autumn'">
              <Leaf :size="15" /> Sonbahar
            </button>
          </nav>

          <div class="destination-grid">
            <button
              v-for="destination in destinations"
              :key="destination"
              type="button"
              class="destination-card"
              :class="{ selected: city === destination }"
              @click="city = destination"
            >
              <span class="destination-copy">
                <small>{{ destinationMeta[destination].eyebrow }}</small>
                <strong>{{ destination }}</strong>
                <span>{{ destinationMeta[destination].detail }}</span>
              </span>
              <ArrowRight :size="16" />
            </button>
          </div>

          <section class="plan-summary">
            <small>{{ suggestion.city }} · {{ season === 'summer' ? 'Yaz kaçışı' : season === 'winter' ? 'Kış kaçışı' : 'Sonbahar rotası' }}</small>
            <h3>Rotanda öne çıkanlar</h3>
            <div class="activity-list">
              <span v-for="activity in suggestion.activities" :key="activity">{{ activity }}</span>
            </div>
          </section>
        </aside>
      </div>
    </transition>
  </Teleport>
</template>

<style scoped>
.travel-bubble {
  position: fixed;
  right: 24px;
  bottom: 24px;
  z-index: 40;
  max-width: 320px;
  min-height: 68px;
  display: flex;
  align-items: center;
  gap: 10px;
  border: 1px solid #cad7d0;
  border-radius: 18px;
  background: white;
  box-shadow: 0 16px 40px rgba(38, 53, 46, 0.18);
  padding: 10px 14px 10px 10px;
  color: #26352e;
  text-align: left;
  cursor: pointer;
}

.bubble-icon {
  width: 46px;
  height: 46px;
  flex: 0 0 auto;
  display: grid;
  place-items: center;
  border-radius: 14px;
  background: #edf3f0;
  color: #33745b;
}

.travel-bubble small,
.travel-bubble strong {
  display: block;
}

.travel-bubble small {
  margin-bottom: 3px;
  color: #33745b;
  font-size: 0.68rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.travel-bubble strong {
  font-family: 'Aleo', Georgia, serif;
  font-size: 0.86rem;
  line-height: 1.25;
}

.drawer-backdrop {
  position: fixed;
  inset: 0;
  z-index: 50;
  display: flex;
  justify-content: flex-end;
  background: rgba(18, 28, 23, 0.28);
  backdrop-filter: blur(3px);
}

.travel-drawer {
  width: min(440px, calc(100vw - 24px));
  height: 100%;
  overflow-y: auto;
  background: #fbfcfb;
  box-shadow: -18px 0 50px rgba(38, 53, 46, 0.16);
  padding: 28px;
}

.drawer-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.kicker {
  color: #33745b;
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  margin-bottom: 5px;
}

.drawer-header h2 {
  font-family: 'Aleo', Georgia, serif;
  font-size: 1.45rem;
}

.close-button {
  width: 38px;
  height: 38px;
  display: grid;
  place-items: center;
  border: 1px solid #dde4e0;
  border-radius: 50%;
  background: white;
  color: #68766f;
  cursor: pointer;
}

.drawer-copy {
  margin: 18px 0;
  color: #68766f;
  line-height: 1.55;
  font-size: 0.9rem;
}

.month-picker {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 5px;
  margin-bottom: 12px;
}

.month-picker button {
  min-height: 34px;
  border: 1px solid #e4e9e6;
  border-radius: 9px;
  background: white;
  color: #68766f;
  cursor: pointer;
  font-size: 0.68rem;
}

.month-picker button.active {
  border-color: #33745b;
  background: #edf3f0;
  color: #286248;
  font-weight: 700;
}

.season-tabs {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
  margin-bottom: 14px;
}

.season-tabs button {
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  border: 1px solid #dde4e0;
  border-radius: 10px;
  background: white;
  color: #68766f;
  cursor: pointer;
  font-size: 0.75rem;
}

.season-tabs button.active {
  border-color: #33745b;
  background: #edf3f0;
  color: #286248;
  font-weight: 700;
}

.destination-grid {
  display: grid;
  gap: 8px;
}

.destination-card {
  min-height: 74px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  border: 1px solid #e4e9e6;
  border-radius: 12px;
  background: white;
  padding: 12px 14px;
  text-align: left;
  cursor: pointer;
}

.destination-card.selected {
  border-color: #33745b;
  background: #f2f7f4;
  box-shadow: inset 0 0 0 1px #33745b;
}

.destination-copy {
  display: flex;
  flex-direction: column;
}

.destination-copy small {
  color: #33745b;
  font-size: 0.65rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.destination-copy strong {
  margin: 3px 0 2px;
  color: #26352e;
  font-family: 'Aleo', Georgia, serif;
  font-size: 0.98rem;
}

.destination-copy span {
  color: #7b887f;
  font-size: 0.75rem;
}

.plan-summary {
  margin-top: 14px;
  border-top: 1px solid #e4e9e6;
  padding-top: 14px;
}

.plan-summary small {
  color: #33745b;
  font-size: 0.68rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.plan-summary h3 {
  margin: 4px 0 9px;
  font-family: 'Aleo', Georgia, serif;
  font-size: 1rem;
}

.activity-list {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}

.activity-list span {
  min-height: 32px;
  display: inline-flex;
  align-items: center;
  border-radius: 999px;
  background: #edf3f0;
  color: #425047;
  padding: 5px 9px;
  font-size: 0.78rem;
}

.drawer-enter-active,
.drawer-leave-active {
  transition: opacity 220ms ease;
}

.drawer-enter-active .travel-drawer,
.drawer-leave-active .travel-drawer {
  transition: transform 220ms ease;
}

.drawer-enter-from,
.drawer-leave-to {
  opacity: 0;
}

.drawer-enter-from .travel-drawer,
.drawer-leave-to .travel-drawer {
  transform: translateX(100%);
}

@media (max-width: 640px) {
  .month-picker {
    grid-template-columns: repeat(4, 1fr);
  }

  .travel-bubble {
    right: 12px;
    bottom: 12px;
    max-width: calc(100vw - 24px);
  }

  .travel-drawer {
    width: 100%;
    height: min(88vh, 760px);
    align-self: flex-end;
    border-radius: 20px 20px 0 0;
  }

  .drawer-backdrop {
    align-items: flex-end;
  }

  .drawer-enter-from .travel-drawer,
  .drawer-leave-to .travel-drawer {
    transform: translateY(100%);
  }
}
</style>
