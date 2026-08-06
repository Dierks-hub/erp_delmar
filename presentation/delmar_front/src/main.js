import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createNotivue } from 'notivue'

import PrimeVue from 'primevue/config'
import ConfirmationService from 'primevue/confirmationservice'
import Preset from './assets/theme/preset.js'

import 'notivue/notification.css'
import 'notivue/animations.css'
import 'notivue/notification-progress.css'

import { registerLicense } from '@primeui/license-manager'

import App from './App.vue'
import router from './router'

registerLicense({ primeui: import.meta.env.VITE_LICENSE_PRIME })

const notivue = createNotivue({
  position: 'bottom-right',
  notifications: {
    global: {
      duration: 3000,
    },
  },
})
const app = createApp(App)

app.use(notivue)
app.use(createPinia())
app.use(PrimeVue, {
  theme: {
    preset: Preset,
  },
})
app.use(ConfirmationService)
app.use(router)

app.mount('#app')
