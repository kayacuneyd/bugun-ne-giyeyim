<script setup>
import { computed, toRef } from 'vue'
import { useOutfitResolver } from '../composables/useOutfitResolver'

const props = defineProps({
  weather: { type: Object, required: true },
  options: { type: Object, default: () => ({ beachMode: false, gender: 'male' }) }
})

const outfit = useOutfitResolver(toRef(props, 'weather'), toRef(props, 'options'))
</script>

<template>
  <div class="character-stage">
    <div class="stage-halo"></div>
    <Transition
      mode="out-in"
      enter-active-class="character-enter"
      leave-active-class="character-leave"
    >
      <img
        :key="outfit.key + '-' + (options.gender || 'male')"
        :src="outfit.image"
        :alt="outfit.summary"
        class="character-image"
        draggable="false"
      />
    </Transition>
    <span v-if="outfit.rainAlert" class="rain-alert">Şemsiye önerilir</span>
  </div>
</template>

<style scoped>
.character-stage {
  position: relative;
  width: 180px;
  height: 300px;
  display: grid;
  place-items: center;
  isolation: isolate;
}
.stage-halo {
  position: absolute;
  width: 210px;
  height: 210px;
  border: 1px dashed #ccd6d0;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(243,244,240,.92) 0 48%, transparent 49%);
  z-index: -1;
}
.character-image {
  width: 168px;
  height: 280px;
  object-fit: contain;
  object-position: center bottom;
  user-select: none;
  filter: drop-shadow(0 12px 14px rgba(38,53,46,.12));
}
.rain-alert {
  position: absolute;
  bottom: 2px;
  min-height: 28px;
  display: inline-flex;
  align-items: center;
  border: 1px solid #dde4e0;
  border-radius: 999px;
  background: rgba(255,255,255,.95);
  color: #425047;
  padding: 4px 9px;
  font-size: .68rem;
  box-shadow: 0 5px 14px rgba(38,53,46,.08);
}
.character-enter,
.character-leave {
  transition: opacity 300ms ease, transform 300ms ease;
}
.character-enter-from,
.character-leave-to {
  opacity: 0;
  transform: scale(.96);
}
</style>
