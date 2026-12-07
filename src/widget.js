import { createApp } from 'vue'
import './style.css'
import App from './App.vue'

class OutfitWidget extends HTMLElement {
  connectedCallback() {
    if (this.app) return
    this.app = createApp(App, {
      initialLocation: this.getAttribute('city') || null
    })
    this.app.mount(this)
  }

  disconnectedCallback() {
    if (this.app) {
      this.app.unmount()
      this.app = null
    }
  }
}

if (!customElements.get('outfit-widget')) {
  customElements.define('outfit-widget', OutfitWidget)
}
