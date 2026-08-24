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
// Deja el atributo data-tema puesto antes de montar, para que la app no
// aparezca clara un instante cuando el tema guardado es oscuro.
import './composables/useTema'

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
    // Por defecto PrimeVue usa 'system', o sea que sus componentes se ponían
    // oscuros según el sistema operativo mientras el resto de la app seguía
    // clara. Atado al mismo atributo que el CSS, los dos cambian juntos.
    options: {
      darkModeSelector: '[data-tema="oscuro"]',
    },
  },
})
app.use(ConfirmationService)
app.use(router)

app.mount('#app')
