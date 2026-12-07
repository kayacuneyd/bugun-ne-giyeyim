<script setup>
import { computed } from 'vue'
import { Route } from '@lucide/vue'
import { getRoadWarning } from '../utils/travelSafety'

const props = defineProps({
  weather: Object
})

const warning = computed(() => getRoadWarning(props.weather))
</script>

<template>
  <section class="panel" :class="warning.risk">
    <span class="icon"><Route :size="18" /></span>
    <div>
      <p class="kicker">Yol ve sürüş</p>
      <h2>{{ warning.risk === 'high' ? 'Dikkatli olun' : warning.risk === 'medium' ? 'Yol kontrolü önerilir' : 'Normal sürüş önlemleri' }}</h2>
      <p>{{ warning.message }}</p>
    </div>
  </section>
</template>

<style scoped>
.panel {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 12px;
  border: 1px solid #e1e6e3;
  border-radius: 16px;
  background: white;
  padding: 18px 20px;
}

.icon {
  width: 36px;
  height: 36px;
  display: grid;
  place-items: center;
  border-radius: 10px;
  background: #edf3f0;
  color: #33745b;
}

.panel.medium .icon {
  background: #fff3d6;
  color: #9a6810;
}

.panel.high .icon {
  background: #fde9e5;
  color: #9a3b2d;
}

.kicker {
  color: #68766f;
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  margin-bottom: 3px;
}

h2 {
  font-size: 1rem;
  margin-bottom: 5px;
}

p:last-child {
  color: #68766f;
  font-size: 0.86rem;
  line-height: 1.5;
}
</style>
