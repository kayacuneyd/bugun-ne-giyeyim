<script setup>
import { computed } from 'vue'
import { Shirt, Check, AlertTriangle, Lightbulb } from '@lucide/vue'
import { getOutfitSuggestion } from '../utils/outfitLogic'
import { matchWardrobe, buildWardrobeWarning } from '../utils/wardrobe'

const props = defineProps({
  weather: Object,
  planLabel: {
    type: String,
    default: 'Şimdi'
  },
  wardrobe: {
    type: Array,
    default: () => []
  }
})

const outfit = computed(() => getOutfitSuggestion({
  ...props.weather,
  wardrobe: props.wardrobe,
  weeklyForecast: props.weather.daily
}))
const wardrobeMatch = computed(() => matchWardrobe({ ...props.weather, wardrobe: props.wardrobe }))
</script>

<template>
  <div class="outfit-card">
    <header class="outfit-header">
      <span class="header-icon"><Shirt :size="18" /></span>
      <div>
        <p class="kicker">{{ planLabel }} için öneri</p>
        <h2 class="outfit-title">Kıyafet önerisi</h2>
      </div>
    </header>
    
    <div class="outfit-main">
      <h3 class="outfit-category">{{ outfit.category }}</h3>
    </div>

    <div class="outfit-items">
      <div v-for="(item, index) in outfit.items" :key="index" class="outfit-item">
        <span class="item-check"><Check :size="14" /></span>
        <span class="item-text">{{ item.text }}</span>
      </div>
    </div>

    <div v-if="outfit.warnings.length > 0" class="outfit-warnings">
      <div v-for="(warning, index) in outfit.warnings" :key="index" class="warning-item">
        <AlertTriangle :size="15" />
        <span>{{ warning }}</span>
      </div>
    </div>

    <div v-if="props.wardrobe.length" class="wardrobe-match">
      <p><strong>{{ wardrobeMatch.matched.length }}</strong> gardrop parçası eşleşti.</p>
      <span>{{ buildWardrobeWarning(wardrobeMatch) }}</span>
    </div>

    <div v-if="outfit.wardrobeAlternatives?.length" class="wardrobe-alternatives">
      <p>Gardrobundan kullanabileceğin alternatifler</p>
      <span v-for="alternative in outfit.wardrobeAlternatives" :key="alternative">{{ alternative }}</span>
    </div>

    <div class="outfit-tip">
      <Lightbulb :size="17" />
      <span class="tip-text">{{ outfit.tip }}</span>
    </div>
  </div>
</template>

<style scoped>
.outfit-card {
  border: 1px solid #e1e6e3;
  border-radius: 16px;
  background: #26352e;
  color: white;
  padding: 20px;
  box-shadow: 0 12px 28px rgba(38, 53, 46, 0.08);
}

.outfit-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
}

.header-icon {
  width: 36px;
  height: 36px;
  display: grid;
  place-items: center;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.1);
}

.kicker {
  color: #b9c8c0;
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  margin-bottom: 2px;
}

.outfit-title {
  font-size: 1.08rem;
}

.outfit-main {
  padding: 14px 0;
  border-top: 1px solid rgba(255,255,255,0.1);
  border-bottom: 1px solid rgba(255,255,255,0.1);
  margin-bottom: 12px;
}

.outfit-category {
  font-family: Georgia, 'Times New Roman', serif;
  font-size: 1.55rem;
  font-weight: 600;
}

.outfit-items {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.outfit-item {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 9px 10px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 9px;
  background: rgba(255, 255, 255, 0.06);
}

.item-check {
  width: 23px;
  height: 23px;
  display: grid;
  place-items: center;
  flex: 0 0 auto;
  border-radius: 50%;
  background: #edf3f0;
  color: #33745b;
}

.item-text {
  font-size: 0.9rem;
  flex: 1;
}

.outfit-warnings {
  margin-bottom: 1.5rem;
}

.warning-item {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 9px 10px;
  background: rgba(255, 210, 145, 0.12);
  border: 1px solid rgba(255, 210, 145, 0.18);
  border-radius: 9px;
  margin-bottom: 6px;
  font-size: 0.82rem;
  line-height: 1.45;
}

.wardrobe-match {
  margin-bottom: 12px;
  padding: 10px;
  border-radius: 9px;
  background: rgba(255, 255, 255, 0.07);
  color: #dfe7e2;
  font-size: 0.78rem;
  line-height: 1.45;
}

.wardrobe-alternatives {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin-bottom: 12px;
  padding: 10px;
  border: 1px solid rgba(185, 200, 192, 0.22);
  border-radius: 9px;
  color: #dfe7e2;
  font-size: 0.78rem;
  line-height: 1.45;
}

.wardrobe-alternatives p {
  color: white;
  font-family: 'Aleo', Georgia, serif;
  font-weight: 600;
}

.outfit-tip {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px;
  background: rgba(255, 255, 255, 0.07);
  border-radius: 9px;
}

.tip-icon {
  font-size: 1.5rem;
}

.tip-text {
  font-size: 0.95rem;
  line-height: 1.5;
}

@media (max-width: 640px) {
  .outfit-card {
    padding: 1.5rem;
  }
  
  .outfit-emoji {
    font-size: 4rem;
  }
  
  .outfit-category {
    font-size: 1.5rem;
  }
}
</style>
