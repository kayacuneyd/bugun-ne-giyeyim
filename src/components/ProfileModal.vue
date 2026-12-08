<script setup>
import { ref, watch } from 'vue'
import { UserRound, X, MapPin } from '@lucide/vue'

const props = defineProps({
  open: Boolean,
  city: {
    type: String,
    default: ''
  },
  profile: {
    type: Object,
    default: null
  }
})
const emit = defineEmits(['close', 'save'])
const gender = ref(props.profile?.gender || 'female')
const name = ref('')
const surname = ref('')
const city = ref(props.city)

watch(() => props.city, value => {
  if (!city.value) city.value = value
})
watch(() => props.open, open => {
  if (!open) return
  gender.value = props.profile?.gender || 'female'
  name.value = props.profile?.name || ''
  surname.value = props.profile?.surname || ''
  city.value = props.profile?.city || props.city
})

const save = () => {
  if (!name.value.trim() || !city.value.trim()) return
  emit('save', {
    gender: gender.value,
    name: name.value.trim(),
    surname: surname.value.trim(),
    city: city.value.trim()
  })
}
</script>

<template>
  <transition name="modal">
    <div v-if="open" class="modal-backdrop" @click.self="emit('close')">
      <section class="profile-modal" role="dialog" aria-modal="true" aria-label="Profil bilgilerini düzenle">
        <header class="modal-header">
          <div class="profile-icon"><UserRound :size="20" /></div>
          <div>
            <p>Bu cihazda saklanır</p>
            <h2>Profil bilgileri</h2>
          </div>
          <button type="button" class="close" aria-label="Kapat" @click="emit('close')"><X :size="18" /></button>
        </header>

        <div class="profile-form">
          <label>
            <span>Adın</span>
            <input v-model="name" type="text" autocomplete="given-name" placeholder="Örn. Deniz" />
          </label>
          <label>
            <span>Soyadın</span>
            <input v-model="surname" type="text" autocomplete="family-name" placeholder="Örn. Yılmaz" />
          </label>
          <label>
            <span>Şehir</span>
            <div class="city-field"><MapPin :size="16" /><input v-model="city" type="text" autocomplete="address-level2" placeholder="İstanbul" /></div>
          </label>
          <fieldset>
            <legend>Karakter tercihi</legend>
            <div class="gender-options">
              <button type="button" :class="{ active: gender === 'male' }" :aria-pressed="gender === 'male'" @click="gender = 'male'">
                Erkek
              </button>
              <button type="button" :class="{ active: gender === 'female' }" :aria-pressed="gender === 'female'" @click="gender = 'female'">
                Kadın
              </button>
            </div>
          </fieldset>
          <p class="privacy-note">Bu profil bir hesaba bağlı değildir. Bilgiler yalnızca bu tarayıcıda saklanır.</p>
          <button type="button" class="save-profile" :disabled="!name.trim() || !city.trim()" @click="save">
            Profili kaydet
          </button>
        </div>
      </section>
    </div>
  </transition>
</template>

<style scoped>
.modal-backdrop { position:fixed;inset:0;z-index:80;display:grid;place-items:center;padding:18px;background:rgba(18,28,23,.42);backdrop-filter:blur(5px); }
.profile-modal { width:min(440px,100%);max-height:calc(100vh - 36px);overflow:auto;border:1px solid #e1e6e3;border-radius:20px;background:#fff;box-shadow:0 24px 80px rgba(20,31,25,.24); }
.modal-header { position:relative;display:flex;align-items:center;gap:11px;padding:24px 24px 18px;border-bottom:1px solid #edf0ee; }
.profile-icon { width:42px;height:42px;display:grid;place-items:center;border-radius:13px;background:#edf3f0;color:#33745b; }
.modal-header p { margin-bottom:3px;color:#829087;font-size:.68rem; }
.modal-header h2 { color:#26352e;font-family:'Aleo',Georgia,serif;font-size:1.35rem; }
.close { width:34px;height:34px;margin-left:auto;border:1px solid #dde4e0;border-radius:50%;background:#fff;display:grid;place-items:center;color:#68766f;cursor:pointer; }
.profile-form { display:flex;flex-direction:column;gap:14px;padding:20px 24px 24px; }
.profile-form label,.profile-form fieldset { display:flex;flex-direction:column;gap:7px;border:0;padding:0; }
.profile-form label>span,.profile-form legend { color:#68766f;font-size:.76rem;font-weight:700; }
.profile-form input { width:100%;height:44px;border:1px solid #dfe5e2;border-radius:10px;background:#fbfcfb;padding:0 12px;outline:none; }
.profile-form input:focus { border-color:#33745b; }
.city-field { position:relative; }
.city-field svg { position:absolute;left:12px;top:14px;color:#33745b; }
.city-field input { padding-left:38px; }
.gender-options { display:grid;grid-template-columns:1fr 1fr;gap:8px; }
.gender-options button { height:42px;border:1px solid #dfe5e2;border-radius:10px;background:#fff;color:#68766f;cursor:pointer; }
.gender-options button.active { border-color:#33745b;background:#edf3f0;color:#286248;font-weight:700; }
.privacy-note { color:#829087;font-size:.7rem;line-height:1.5; }
.save-profile { height:46px;border:0;border-radius:11px;background:#26352e;color:#fff;font-weight:750;cursor:pointer; }
.save-profile:disabled { opacity:.45;cursor:not-allowed; }
.modal-enter-active,.modal-leave-active { transition:opacity .2s ease; }
.modal-enter-from,.modal-leave-to { opacity:0; }
</style>
