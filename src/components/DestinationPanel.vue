<script setup>
import { ref, computed } from 'vue'
import { Palmtree, Snowflake } from '@lucide/vue'
import { listTurkeyDestinations, getTurkeyDestinationSuggestion } from '../utils/travelDestinations'

const city = ref('Antalya')
const season = ref('summer')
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
</script>

<template>
  <section class="travel-discovery">
    <header class="discovery-header">
      <div>
        <p class="kicker">Türkiye tatil rehberi</p>
        <h2>Gidilecek yere göre paketini hazırla</h2>
      </div>
      <nav class="season-tabs" role="tablist" aria-label="Tatil sezonu">
        <button type="button" role="tab" :aria-selected="season === 'summer'" :class="{ active: season === 'summer' }" @click="season = 'summer'">
          <Palmtree :size="14" /> Yaz
        </button>
        <button type="button" role="tab" :aria-selected="season === 'winter'" :class="{ active: season === 'winter' }" @click="season = 'winter'">
          <Snowflake :size="14" /> Kış
        </button>
      </nav>
    </header>

    <div class="destination-grid">
      <button
        v-for="destination in destinations"
        :key="destination"
        type="button"
        class="destination-card"
        :class="{ selected: city === destination }"
        @click="city = destination"
      >
        <span class="destination-index">{{ String(destinations.indexOf(destination) + 1).padStart(2, '0') }}</span>
        <span class="destination-copy">
          <small>{{ destinationMeta[destination].eyebrow }}</small>
          <strong>{{ destination }}</strong>
          <span>{{ destinationMeta[destination].detail }}</span>
        </span>
      </button>
    </div>

    <div class="recommendation-strip">
      <div>
        <small>{{ suggestion.city }} · {{ season === 'summer' ? 'Yaz günleri' : 'Kış günleri' }}</small>
        <h3>Bu rotada öne çıkanlar</h3>
      </div>
      <div class="activity-list">
        <span v-for="activity in suggestion.activities" :key="activity" class="activity">
          <Palmtree v-if="season === 'summer'" :size="14" />
          <Snowflake v-else :size="14" />
          {{ activity }}
        </span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.travel-discovery {
  border: 1px solid #e1e6e3;
  border-radius: 16px;
  background: white;
  padding: 20px;
  overflow: hidden;
}

.discovery-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}

.kicker {
  color: #68766f;
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  margin-bottom: 3px;
}

h2 {
  font-family: 'Aleo', Georgia, serif;
  font-size: 1.08rem;
  margin-bottom: 0;
}

.season-tabs {
  display: inline-flex;
  flex: 0 0 auto;
  padding: 3px;
  border: 1px solid #dde4e0;
  border-radius: 999px;
  background: #f7f9f8;
}

.season-tabs button {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-height: 34px;
  padding: 5px 9px;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: #68766f;
  cursor: pointer;
  font-size: 0.76rem;
}

.season-tabs button.active {
  background: #26352e;
  color: white;
}

.destination-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  margin-bottom: 12px;
}

.destination-card {
  min-height: 78px;
  display: flex;
  align-items: flex-start;
  gap: 10px;
  border: 1px solid #edf0ee;
  border-radius: 12px;
  background: #fbfcfb;
  padding: 11px;
  text-align: left;
  cursor: pointer;
  transition: border-color 180ms ease, background 180ms ease, transform 180ms ease;
}

.destination-card:hover {
  transform: translateY(-2px);
  border-color: #bac7c0;
}

.destination-card.selected {
  border-color: #33745b;
  background: #f2f7f4;
  box-shadow: inset 0 0 0 1px #33745b;
}

.destination-index {
  color: #9aa69f;
  font-family: 'Roboto Slab', Georgia, serif;
  font-size: 0.68rem;
  margin-top: 2px;
}

.destination-copy {
  display: flex;
  flex-direction: column;
  min-width: 0;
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
  font-size: 0.92rem;
}

.destination-copy span {
  color: #7b887f;
  font-size: 0.69rem;
  line-height: 1.35;
}

.recommendation-strip {
  display: grid;
  grid-template-columns: 0.75fr 1.25fr;
  align-items: center;
  gap: 12px;
  border-top: 1px solid #edf0ee;
  padding-top: 12px;
}

.recommendation-strip small {
  color: #33745b;
  font-family: 'Gelasio', Georgia, serif;
  font-size: 0.68rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.recommendation-strip h3 {
  margin-top: 3px;
  color: #26352e;
  font-family: 'Aleo', Georgia, serif;
  font-size: 0.88rem;
}

.activity-list {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}

.activity {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 32px;
  padding: 5px 9px;
  border-radius: 999px;
  background: #f1f5f3;
  color: #425047;
  font-size: 0.78rem;
}

@media (max-width: 420px) {
  .discovery-header {
    flex-direction: column;
  }

  .destination-grid,
  .recommendation-strip {
    grid-template-columns: 1fr;
  }
}
</style>
