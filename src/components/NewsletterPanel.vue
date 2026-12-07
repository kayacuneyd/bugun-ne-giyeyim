<script setup>
import { ref } from 'vue'
import { Bell, Mail, Check } from '@lucide/vue'
import { createNotificationPreference } from '../utils/notificationPreference'

const email = ref('')
const frequency = ref('daily')
const consent = ref(false)
const status = ref('')
const error = ref('')

const savePreference = () => {
  error.value = ''
  status.value = ''
  try {
    const preference = createNotificationPreference({
      email: email.value,
      frequency: frequency.value,
      consent: consent.value
    })
    localStorage.setItem('notificationPreference', JSON.stringify(preference))
    status.value = 'Tercihin kaydedildi.'
  } catch (err) {
    error.value = err.message
  }
}
</script>

<template>
  <section class="panel">
    <header class="panel-header">
      <span class="icon"><Bell :size="18" /></span>
      <div>
        <p class="kicker">İsteğe bağlı hatırlatma</p>
        <h2>Günlük hazırlık özeti</h2>
      </div>
    </header>

    <form @submit.prevent="savePreference">
      <label class="email-label">
        <Mail :size="16" />
        <input v-model="email" type="email" placeholder="E-posta adresi" />
      </label>
      <select v-model="frequency" aria-label="Gönderim sıklığı">
        <option value="daily">Her gün</option>
        <option value="weekly">Haftada bir</option>
      </select>
      <label class="consent">
        <input v-model="consent" type="checkbox" />
        <span>Bu hatırlatmayı almak istiyorum.</span>
      </label>
      <button type="submit">Hatırlatmayı kaydet</button>
      <p v-if="status" class="success"><Check :size="15" /> {{ status }}</p>
      <p v-if="error" class="form-error" role="alert">{{ error }}</p>
    </form>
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
  margin-bottom: 14px;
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

form {
  display: grid;
  gap: 9px;
}

.email-label {
  min-height: 42px;
  display: flex;
  align-items: center;
  gap: 8px;
  border: 1px solid #dfe5e2;
  border-radius: 9px;
  padding: 0 11px;
  color: #68766f;
}

.email-label input {
  flex: 1;
  min-width: 0;
  border: 0;
  outline: 0;
  background: transparent;
  color: #26352e;
}

select {
  min-height: 42px;
  border: 1px solid #dfe5e2;
  border-radius: 9px;
  background: white;
  color: #26352e;
  padding: 0 10px;
}

.consent {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  color: #68766f;
  font-size: 0.78rem;
}

button {
  min-height: 42px;
  border: 0;
  border-radius: 9px;
  background: #26352e;
  color: white;
  cursor: pointer;
}

.success,
.form-error {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.78rem;
}

.success {
  color: #33745b;
}

.form-error {
  color: #9a3b2d;
}
</style>
