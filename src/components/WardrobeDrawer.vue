<script setup>
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { X } from '@lucide/vue'
import WardrobePanel from './WardrobePanel.vue'

const props = defineProps({
  open: Boolean,
  modelValue: {
    type: Array,
    default: () => []
  }
})
const emit = defineEmits(['close', 'update:modelValue'])
const drawer = ref(null)
const closeButton = ref(null)
let previousFocus = null
let previousOverflow = ''

const handleKeydown = event => {
  if (event.key === 'Escape') {
    emit('close')
    return
  }
  if (event.key !== 'Tab') return

  const focusable = [...drawer.value.querySelectorAll(
    'button:not(:disabled), input:not(:disabled), [href], [tabindex]:not([tabindex="-1"])'
  )]
  if (!focusable.length) return
  const first = focusable[0]
  const last = focusable[focusable.length - 1]
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
  }
}

watch(() => props.open, async open => {
  if (open) {
    previousFocus = document.activeElement
    previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    await nextTick()
    closeButton.value?.focus()
    return
  }
  document.body.style.overflow = previousOverflow
  if (previousFocus instanceof HTMLElement) previousFocus.focus()
}, { flush: 'post' })

onBeforeUnmount(() => {
  document.body.style.overflow = previousOverflow
  if (previousFocus instanceof HTMLElement) previousFocus.focus()
})
</script>

<template>
  <Teleport to="body">
    <Transition name="wardrobe-drawer">
      <div v-if="open" class="drawer-backdrop" @mousedown.self="emit('close')">
        <aside
          ref="drawer"
          class="drawer-panel"
          role="dialog"
          aria-modal="true"
          aria-label="Gardırop tercihleri"
          tabindex="-1"
          @keydown="handleKeydown"
        >
          <header class="drawer-header">
            <div>
              <p>Önerini kişiselleştir</p>
              <h2>Gardırobun</h2>
            </div>
            <button ref="closeButton" type="button" class="close-button" aria-label="Gardırop çekmecesini kapat" @click="emit('close')">
              <X :size="18" />
            </button>
          </header>
          <WardrobePanel
            :model-value="modelValue"
            @update:model-value="emit('update:modelValue', $event)"
          />
        </aside>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.drawer-backdrop {
  position: fixed;
  inset: 0;
  z-index: 90;
  display: flex;
  background: rgba(18, 28, 23, .38);
  backdrop-filter: blur(3px);
}

.drawer-panel {
  width: min(420px, 100%);
  height: 100%;
  overflow: auto;
  margin-right: auto;
  padding: 22px;
  background: #f8faf9;
  box-shadow: 20px 0 60px rgba(20, 31, 25, .18);
  outline: none;
}

.drawer-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 20px;
}

.drawer-header p {
  margin-bottom: 4px;
  color: #68766f;
  font-size: .72rem;
  text-transform: uppercase;
  letter-spacing: .08em;
}

.drawer-header h2 {
  color: #26352e;
  font-family: 'Aleo', Georgia, serif;
  font-size: 1.5rem;
}

.close-button {
  width: 38px;
  height: 38px;
  display: grid;
  flex: 0 0 auto;
  place-items: center;
  border: 1px solid #dfe5e2;
  border-radius: 50%;
  background: #fff;
  color: #68766f;
  cursor: pointer;
}

.wardrobe-drawer-enter-active,
.wardrobe-drawer-leave-active {
  transition: opacity .22s ease;
}

.wardrobe-drawer-enter-active .drawer-panel,
.wardrobe-drawer-leave-active .drawer-panel {
  transition: transform .26s cubic-bezier(.2, .8, .2, 1);
}

.wardrobe-drawer-enter-from,
.wardrobe-drawer-leave-to {
  opacity: 0;
}

.wardrobe-drawer-enter-from .drawer-panel,
.wardrobe-drawer-leave-to .drawer-panel {
  transform: translateX(-100%);
}

@media (prefers-reduced-motion: reduce) {
  .wardrobe-drawer-enter-active,
  .wardrobe-drawer-leave-active,
  .wardrobe-drawer-enter-active .drawer-panel,
  .wardrobe-drawer-leave-active .drawer-panel {
    transition-duration: .01ms !important;
  }
}
</style>
