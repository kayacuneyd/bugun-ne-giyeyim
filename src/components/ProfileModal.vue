<script setup>
import { ref, watch } from 'vue'
import { UserRound, X, Sparkles, MapPin } from '@lucide/vue'

const props = defineProps({
  open: Boolean,
  city: {
    type: String,
    default: ''
  }
})
const emit = defineEmits(['close', 'save'])
const gender = ref('female')
const name = ref('')
const city = ref(props.city)
const notifications = ref(false)

watch(() => props.city, value => {
  if (!city.value) city.value = value
})

const save = () => {
  if (!name.value.trim() || !city.value.trim()) return
  if (notifications.value && 'Notification' in window) {
    Notification.requestPermission().catch(() => {})
  }
  emit('save', {
    gender: gender.value,
    name: name.value.trim(),
    city: city.value.trim(),
    notifications: notifications.value
  })
}
</script>

<template>
  <transition name="modal">
    <div v-if="open" class="modal-backdrop" @click.self="emit('close')">
      <section class="profile-modal" role="dialog" aria-modal="true" aria-label="Profilini kişiselleştir">
        <button type="button" class="close" aria-label="Kapat" @click="emit('close')"><X :size="18" /></button>

        <div class="showcase">
          <div class="showcase-avatar" :class="gender">
            <div class="avatar-hair"></div>
            <div class="avatar-head"></div>
            <div class="avatar-body"><span>12°</span></div>
            <div class="avatar-legs"></div>
          </div>
          <div class="showcase-copy">
            <span class="showcase-badge"><Sparkles :size="14" /> Senin için hazırlanır</span>
            <h2>{{ name || 'Senin' }} adına hava planın</h2>
            <p>{{ city || 'Şehrini' }} için saat saat kıyafetini ve yol koşullarını birlikte hazırlayalım.</p>
          </div>
        </div>

        <div class="profile-form">
          <label>
            <span>Adın</span>
            <input v-model="name" type="text" placeholder="Örn. Cüneyt" />
          </label>
          <label>
            <span>Yaşadığın şehir</span>
            <div class="city-field"><MapPin :size="16" /><input v-model="city" type="text" placeholder="İstanbul" /></div>
          </label>
          <fieldset>
            <legend>Cinsiyet</legend>
            <div class="gender-options">
              <button type="button" :class="{ active: gender === 'male' }" @click="gender = 'male'">
                <UserRound :size="17" /> Bay
              </button>
              <button type="button" :class="{ active: gender === 'female' }" @click="gender = 'female'">
                <UserRound :size="17" /> Bayan
              </button>
            </div>
          </fieldset>
          <label class="notification-option">
            <input v-model="notifications" type="checkbox" />
            <span>Sabah hava ve hazırlık hatırlatıları</span>
          </label>
          <button type="button" class="save-profile" :disabled="!name.trim() || !city.trim()" @click="save">
            Kişisel deneyimi başlat
          </button>
        </div>
      </section>
    </div>
  </transition>
</template>

<style scoped>
.modal-backdrop { position: fixed; inset: 0; z-index: 80; display: grid; place-items: center; padding: 18px; background: rgba(18,28,23,.42); backdrop-filter: blur(5px); }
.profile-modal { width: min(760px,100%); max-height: calc(100vh - 36px); overflow:auto; position:relative; display:grid; grid-template-columns:.9fr 1.1fr; border-radius:22px; background:#fff; box-shadow:0 24px 80px rgba(20,31,25,.24); }
.close { position:absolute; right:14px; top:14px; z-index:2; width:36px;height:36px;border:1px solid #dde4e0;border-radius:50%;background:#fff;display:grid;place-items:center;color:#68766f;cursor:pointer; }
.showcase { min-height:460px; position:relative; display:flex; flex-direction:column; justify-content:flex-end; overflow:hidden; background:linear-gradient(160deg,#edf6f1,#cddfcf); padding:28px; }
.showcase:before { content:''; position:absolute; width:260px;height:260px;border:1px solid rgba(51,116,91,.18);border-radius:50%;top:-90px;right:-70px;box-shadow:0 0 0 32px rgba(255,255,255,.12),0 0 0 64px rgba(255,255,255,.08); }
.showcase-avatar { position:absolute; left:50%; bottom:132px; width:150px;height:230px;transform:translateX(-50%); }
.avatar-head,.avatar-hair,.avatar-body,.avatar-legs { position:absolute; left:50%; transform:translateX(-50%); }
.avatar-head { top:36px;width:62px;height:72px;border-radius:45% 45% 48% 48%;background:#ddb18d;z-index:2; }
.avatar-hair { top:20px;width:72px;height:54px;border-radius:45px 45px 20px 20px;background:#30261f;z-index:3; }
.showcase-avatar.female .avatar-hair { height:78px;width:82px;border-radius:42px 42px 28px 28px; }
.avatar-body { top:105px;width:96px;height:92px;border-radius:28px 28px 14px 14px;background:#33745b;z-index:2;color:#fff;font-weight:800;display:flex;justify-content:center;padding-top:28px; }
.avatar-legs { top:193px;width:86px;height:38px;border-radius:8px;background:#26352e; }
.showcase-copy { position:relative; z-index:4; }
.showcase-badge { display:inline-flex;align-items:center;gap:6px;color:#33745b;font-size:.72rem;text-transform:uppercase;letter-spacing:.07em;margin-bottom:8px; }
.showcase-copy h2 { font-family:'Aleo',Georgia,serif;font-size:1.55rem;margin-bottom:8px; }
.showcase-copy p { color:#68766f;line-height:1.5;font-size:.86rem; }
.profile-form { display:flex;flex-direction:column;gap:16px;padding:64px 28px 28px; }
.profile-form label,.profile-form fieldset { display:flex;flex-direction:column;gap:7px;border:0; }
.profile-form label>span,.profile-form legend { color:#68766f;font-size:.78rem;font-weight:700; }
.profile-form input { width:100%;height:48px;border:1px solid #dfe5e2;border-radius:11px;background:#fbfcfb;padding:0 12px;outline:none; }
.profile-form input:focus { border-color:#33745b; }
.city-field { position:relative; }
.city-field svg { position:absolute;left:12px;top:16px;color:#33745b; }
.city-field input { padding-left:38px; }
.gender-options { display:grid;grid-template-columns:1fr 1fr;gap:8px; }
.gender-options button { height:48px;border:1px solid #dfe5e2;border-radius:11px;background:#fff;color:#68766f;display:flex;align-items:center;justify-content:center;gap:8px;cursor:pointer; }
.gender-options button.active { border-color:#33745b;background:#edf3f0;color:#286248;font-weight:700; }
.save-profile { height:50px;border:0;border-radius:12px;background:#26352e;color:#fff;font-weight:750;cursor:pointer;margin-top:auto; }
.save-profile:disabled { opacity:.45;cursor:not-allowed; }
.notification-option { height:44px !important; flex-direction:row !important; align-items:center; border:1px solid #dfe5e2;border-radius:11px;padding:0 12px; }
.notification-option input { width:18px;height:18px;margin:0;accent-color:#33745b; }
.modal-enter-active,.modal-leave-active { transition:opacity .2s ease; }
.modal-enter-from,.modal-leave-to { opacity:0; }
@media(max-width:640px){ .profile-modal{grid-template-columns:1fr}.showcase{min-height:300px}.showcase-avatar{bottom:95px;transform:translateX(-50%) scale(.78)}.profile-form{padding:24px}.showcase-copy h2{font-size:1.25rem} }
</style>
