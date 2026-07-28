import { createApp } from 'vue'
import PrimeVue from 'primevue/config';
import { registerLicense } from '@primeui/license-manager'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'

registerLicense({ primeui: import.meta.env.VITE_LICENSE_PRIME })

const app = createApp(App)

app.use(createPinia())
app.use(PrimeVue)
app.use(router)

app.mount('#app')
