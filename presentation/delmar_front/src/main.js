import { createApp } from 'vue'
import { createPinia } from 'pinia'

import PrimeVue from 'primevue/config';
import Preset from './assets/theme/preset.js';

import { registerLicense } from '@primeui/license-manager'

import App from './App.vue'
import router from './router'

registerLicense({ primeui: import.meta.env.VITE_LICENSE_PRIME })

const app = createApp(App)

app.use(createPinia())
app.use(PrimeVue, {
  theme: {
    preset: Preset,
  },
})
app.use(router)

app.mount('#app')
