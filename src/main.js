import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import { initPreline } from './preline'

createApp(App).mount('#app')
initPreline()

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {})
}
