<script setup>
import { computed, ref } from 'vue'
import { Shirt, Layers, Footprints, Sun, AlertTriangle, Lightbulb, ThumbsDown, ThumbsUp } from '@lucide/vue'
import { getOutfitSuggestion } from '../utils/outfitLogic'
import { matchWardrobe, buildWardrobeWarning } from '../utils/wardrobe'
import { resolveOutfit } from '../utils/outfitResolver'
import { OUTFIT_FEEDBACK_REASONS } from '../utils/outfitFeedback'

const props = defineProps({
  weather: Object,
  planLabel: {
    type: String,
    default: 'Şimdi'
  },
  activity: {
    type: String,
    default: 'daily'
  },
  wardrobe: {
    type: Array,
    default: () => []
  },
  feedbackStatus: {
    type: String,
    default: ''
  }
})
const emit = defineEmits(['feedback', 'open-wardrobe'])
const showReasons = ref(false)
const selectedReason = ref('')
const feedbackReasonLabels = {
  too_cold: 'Daha soğuk hissettirdi',
  too_warm: 'Daha sıcak hissettirdi',
  not_in_wardrobe: 'Parça gardırobumda yok',
  style: 'Tarzıma uygun değil',
  other: 'Diğer'
}
const feedbackReasons = OUTFIT_FEEDBACK_REASONS.map(value => ({
  value,
  label: feedbackReasonLabels[value]
}))

const outfit = computed(() => getOutfitSuggestion({
  ...props.weather,
  wardrobe: props.wardrobe,
  weeklyForecast: props.weather?.daily
}))
const wardrobeMatch = computed(() => matchWardrobe({ ...props.weather, wardrobe: props.wardrobe }))
const resolvedOutfit = computed(() => resolveOutfit(
  props.weather || {},
  props.activity === 'beach' ? 'beach' : 'city',
  props.activity
))
const outfitCards = computed(() => [
  { title: 'Üst katman', detail: resolvedOutfit.value.top, icon: Shirt },
  { title: 'Alt parça', detail: resolvedOutfit.value.bottom, icon: Layers },
  { title: 'Ayakkabı', detail: resolvedOutfit.value.footwear, icon: Footprints },
  { title: 'Aksesuar', detail: resolvedOutfit.value.accessories.join(', ') || 'Gerek yok', icon: Sun }
])

const submitFeedback = () => {
  emit('feedback', { rating: 'not-helpful', reason: selectedReason.value })
}
</script>

<template>
  <section class="outfit-card" aria-label="Kıyafet önerisi">
    <header class="outfit-header">
      <div class="heading-copy">
        <span class="header-icon"><Shirt :size="17" /></span>
        <div>
          <p class="kicker">{{ planLabel }} için öneri</p>
          <h2>Kıyafet planın</h2>
        </div>
      </div>
      <button type="button" class="wardrobe-button" @click="emit('open-wardrobe')">
        Gardırobum
      </button>
    </header>

    <h3 class="outfit-category">{{ outfit.category }}</h3>
    <div class="outfit-items">
      <article v-for="card in outfitCards" :key="card.title" class="outfit-item">
        <span class="item-icon"><component :is="card.icon" :size="17" /></span>
        <span class="item-copy">
          <small>{{ card.title }}</small>
          <strong>{{ card.detail }}</strong>
        </span>
      </article>
    </div>

    <div v-if="outfit.warnings.length" class="outfit-warnings">
      <div v-for="(warning, index) in outfit.warnings" :key="index" class="warning-item">
        <AlertTriangle :size="15" />
        <span>{{ warning }}</span>
      </div>
    </div>

    <div v-if="wardrobe.length" class="wardrobe-match">
      <p><strong>{{ wardrobeMatch.matched.length }}</strong> gardırop parçan bu öneriyle eşleşti.</p>
      <span v-if="wardrobeMatch.matched.length">Eşleşen: {{ wardrobeMatch.matched.join(', ') }}.</span>
      <span>{{ buildWardrobeWarning(wardrobeMatch) }}</span>
      <div v-if="outfit.wardrobeAlternatives?.length" class="wardrobe-alternatives">
        Alternatiflerin: {{ outfit.wardrobeAlternatives.join(', ') }}
      </div>
    </div>

    <div class="outfit-tip">
      <Lightbulb :size="16" />
      <span>{{ outfit.tip }}</span>
    </div>

    <section class="feedback-panel" aria-label="Kıyafet önerisi geri bildirimi">
      <p v-if="feedbackStatus === 'saved'" class="feedback-thanks" role="status">
        Teşekkürler, geri bildirimin bu cihazda kaydedildi.
      </p>
      <template v-else-if="showReasons">
        <p>Öneri neden uygun olmadı? <small>İstersen bir neden seç.</small></p>
        <div class="feedback-reasons">
          <button
            v-for="reason in feedbackReasons"
            :key="reason.value"
            type="button"
            :class="{ selected: selectedReason === reason.value }"
            :aria-pressed="selectedReason === reason.value"
            @click="selectedReason = reason.value"
          >
            {{ reason.label }}
          </button>
        </div>
        <div class="feedback-actions">
          <button type="button" class="feedback-send" @click="submitFeedback">Gönder</button>
          <button type="button" class="feedback-cancel" @click="showReasons = false">Vazgeç</button>
        </div>
      </template>
      <template v-else>
        <span>Bu öneri işine yaradı mı?</span>
        <div class="feedback-actions">
          <button type="button" class="feedback-vote" @click="emit('feedback', { rating: 'helpful' })">
            <ThumbsUp :size="14" /> Evet
          </button>
          <button type="button" class="feedback-vote" @click="showReasons = true">
            <ThumbsDown :size="14" /> Pek değil
          </button>
        </div>
      </template>
    </section>
  </section>
</template>

<style scoped>
.outfit-card {
  padding: 18px;
  border: 1px solid #e1e6e3;
  border-radius: 16px;
  background: #fff;
  color: #26352e;
  box-shadow: 0 10px 28px rgba(31, 42, 36, .04);
}

.outfit-header,
.heading-copy {
  display: flex;
  align-items: center;
}

.outfit-header {
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}

.heading-copy {
  gap: 9px;
}

.header-icon,
.item-icon {
  display: grid;
  flex: 0 0 auto;
  place-items: center;
  border-radius: 10px;
  background: #edf3f0;
  color: #33745b;
}

.header-icon {
  width: 36px;
  height: 36px;
}

.kicker {
  margin-bottom: 2px;
  color: #68766f;
  font-size: .68rem;
  text-transform: uppercase;
  letter-spacing: .07em;
}

.outfit-header h2 {
  color: #26352e;
  font-size: 1rem;
}

.wardrobe-button {
  min-height: 34px;
  border: 1px solid #dfe5e2;
  border-radius: 9px;
  background: #fff;
  color: #33745b;
  padding: 0 10px;
  cursor: pointer;
  font-size: .7rem;
  font-weight: 700;
}

.wardrobe-button:hover {
  background: #f3f7f4;
}

.outfit-category {
  margin-bottom: 10px;
  color: #26352e;
  font-family: 'Aleo', Georgia, serif;
  font-size: 1.16rem;
}

.outfit-items {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.outfit-item {
  min-height: 66px;
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 9px;
  border: 1px solid #edf0ee;
  border-radius: 11px;
  background: #fbfcfb;
}

.item-icon {
  width: 32px;
  height: 32px;
  border-radius: 9px;
}

.item-copy {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.item-copy small {
  color: #829087;
  font-size: .62rem;
}

.item-copy strong {
  color: #34443b;
  font-size: .73rem;
  line-height: 1.3;
}

.outfit-warnings {
  margin-top: 9px;
}

.warning-item {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  margin-top: 6px;
  padding: 8px 9px;
  border: 1px solid #f1e2c4;
  border-radius: 9px;
  background: #fffaf0;
  color: #75571e;
  font-size: .72rem;
  line-height: 1.4;
}

.wardrobe-match {
  display: grid;
  gap: 4px;
  margin-top: 9px;
  padding: 9px 10px;
  border-radius: 9px;
  background: #f5f8f6;
  color: #68766f;
  font-size: .7rem;
  line-height: 1.4;
}

.wardrobe-match strong {
  color: #33745b;
}

.wardrobe-alternatives {
  color: #425047;
}

.outfit-tip {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  margin-top: 9px;
  padding: 9px 10px;
  border-radius: 9px;
  background: #edf3f0;
  color: #425047;
  font-size: .73rem;
  line-height: 1.45;
}

.outfit-tip svg {
  flex: 0 0 auto;
  color: #33745b;
}

.feedback-panel {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 9px;
  margin-top: 12px;
  padding-top: 11px;
  border-top: 1px solid #edf0ee;
  color: #68766f;
  font-size: .7rem;
}

.feedback-panel p {
  width: 100%;
  color: #425047;
}

.feedback-panel p small {
  color: #829087;
  font-size: .66rem;
  font-weight: 400;
}

.feedback-thanks {
  color: #33745b !important;
}

.feedback-actions,
.feedback-reasons {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.feedback-vote,
.feedback-reasons button,
.feedback-cancel,
.feedback-send {
  min-height: 31px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  border: 1px solid #dfe5e2;
  border-radius: 8px;
  background: #fff;
  color: #425047;
  padding: 0 8px;
  cursor: pointer;
  font-size: .66rem;
}

.feedback-reasons button.selected,
.feedback-send {
  border-color: #33745b;
  background: #edf3f0;
  color: #286248;
}

@media (max-width: 420px) {
  .outfit-card {
    padding: 14px;
  }

  .outfit-items {
    grid-template-columns: 1fr;
  }
}
</style>
