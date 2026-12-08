<script setup>
import { ref, watch } from 'vue'
import { Shirt, Check } from '@lucide/vue'

const props = defineProps({
  modelValue: {
    type: Array,
    default: () => []
  }
})
const emit = defineEmits(['update:modelValue'])

const items = [
  ['mont', 'Mont'],
  ['kazak', 'Kazak'],
  ['hirka', 'Hırka'],
  ['ceket', 'İnce ceket'],
  ['tisort', 'Tişört'],
  ['gomlek', 'Gömlek'],
  ['pantolon', 'Pantolon'],
  ['sort', 'Şort'],
  ['ayakkabi', 'Kapalı ayakkabı'],
  ['bot', 'Su geçirmez bot'],
  ['semsiye', 'Şemsiye'],
  ['yagmurluk', 'Yağmurluk']
]

const selected = ref([...props.modelValue])
watch(selected, value => emit('update:modelValue', value), { deep: true })
</script>

<template>
  <section class="panel">
    <header class="panel-header">
      <span class="icon"><Shirt :size="18" /></span>
      <div>
        <p class="kicker">Kişiselleştir</p>
        <h2>Gardırobundakiler</h2>
      </div>
    </header>
    <p class="hint">Sahip olduğun parçaları seç; öneri bunlarla eşleşsin. Seçimin bu cihazda saklanır.</p>
    <div class="choices">
      <label v-for="[key, label] in items" :key="key" class="choice">
        <input v-model="selected" type="checkbox" :value="key" />
        <span class="check"><Check :size="13" /></span>
        <span>{{ label }}</span>
      </label>
    </div>
  </section>
</template>

<style scoped>
.panel {
  border: 1px solid #e1e6e3;
  border-radius: 16px;
  background: white;
  padding: 20px;
}

.panel-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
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

.kicker {
  color: #68766f;
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  margin-bottom: 2px;
}

h2 {
  font-size: 1.08rem;
}

.hint {
  color: #68766f;
  font-size: 0.86rem;
  line-height: 1.5;
  margin-bottom: 14px;
}

.choices {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 7px;
}

.choice {
  min-height: 38px;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 8px;
  border: 1px solid #edf0ee;
  border-radius: 9px;
  color: #425047;
  font-size: 0.82rem;
  cursor: pointer;
}

.choice input {
  position: absolute;
  opacity: 0;
}

.check {
  width: 20px;
  height: 20px;
  display: grid;
  place-items: center;
  flex: 0 0 auto;
  border: 1px solid #ccd5d0;
  border-radius: 6px;
  color: transparent;
}

.choice input:checked + .check {
  border-color: #33745b;
  background: #33745b;
  color: white;
}

.choice:has(input:checked) {
  border-color: #a9beb2;
  background: #f6faf8;
}

@media (max-width: 420px) {
  .choices {
    grid-template-columns: 1fr;
  }
}
</style>
