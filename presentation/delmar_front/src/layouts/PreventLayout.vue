<script setup>
import { onMounted, onUnmounted, ref, Transition } from 'vue'
import { storeToRefs } from 'pinia'

import { publicApi } from '@/api/publicApi'
import { useConnectionStore } from '@/stores/connection'

const connectionStore = useConnectionStore()
const { isBackendDown } = storeToRefs(connectionStore)

const POLL_INTERVAL_MS = 5000
const MAX_ATTEMPTS = 5

const checking = ref(true)
const attempts = ref(0)
let pollTimer = null

async function checkConnection() {
  try {
    if (attempts.value < MAX_ATTEMPTS) {
      await publicApi.get('/test')
      checking.value = false
      clearInterval(pollTimer)
      return
    }
  } catch (error) {
    attempts.value++
    if (attempts.value >= MAX_ATTEMPTS) {
      checking.value = false
      clearInterval(pollTimer)
    }
  }
}

onMounted(async () => {
  await checkConnection()
  pollTimer = setInterval(checkConnection, POLL_INTERVAL_MS)
})

async function retry() {
  clearInterval(pollTimer)
  attempts.value = 0
  checking.value = true
  await checkConnection()
  pollTimer = setInterval(checkConnection, POLL_INTERVAL_MS)
}

onUnmounted(() => {
  clearInterval(pollTimer)
})
</script>

<template>
    <div
      v-if="isBackendDown"
      class="flex flex-col items-center justify-center min-h-screen bg-light font-family"
    >
      <!-- Contenedor relativo para las dos imágenes -->
      <div class="relative flex items-center justify-center">
        <!-- Background (la silueta/mano) -->
        <img
          class="w-55 h-55 object-contain"
          src="/images/background/error_index_bg.png"
          alt="background 404"
        />

        <!-- Objeto (el cubo rojo) - centrado absolutamente -->
        <img
          class="absolute w-40 h-40 object-contain pulse-shadow"
          src="/images/moving-image/error_index.png"
          alt="moving image 404"
        />
      </div>
      <transition>
        <div v-if="checking" class="flex flex-col items-center gap-4 mt-8">
          <ProgressSpinner
            :style="{ width: '50px', height: '50px' }"
            :strokeWidth="10"
            fill="none"
            animation-duration=".8s"
          />
          <h1 class="text-xl">Reintentando conexión...</h1>
          <p class="text-sm text-gray-500">
            Intento <span class="font-bold text-gray-700">{{ attempts }}/{{ MAX_ATTEMPTS }}</span>
          </p>
        </div>
      </transition>
      <div v-if="attempts === 5">
        <transition>
          <span class="flex justify-center flex-col items-center gap-2">
            <h1 class="text-2xl">El backend no responde.</h1>
            <p class="text-center text-sm text-gray-500">
              No pudimos establecer conexión con el servidor. Por favor, verifica tu conexión a
              internet o intenta nuevamente en unos momentos.
            </p>
          </span>
        </transition>
        <div class="flex justify-center flex-col items-center mt-4">
          <Button severity="secondary" outlined @click="retry">Reintentar</Button>
        </div>
      </div>
    </div>
    <slot v-else />
</template>
<style scoped>
.pulse-shadow {
  animation: pulse-shadow 2s ease-in-out infinite;
}

@keyframes pulse-shadow {
  0%,
  100% {
    filter: drop-shadow(0 0 8px rgba(219, 39, 39, 0.3));
  }
  50% {
    filter: drop-shadow(0 0 24px rgba(219, 39, 119, 0.7));
  }
}

.v-enter-active,
.v-leave-active {
  transition: opacity 0.5s ease;
}

.v-enter-from,
.v-leave-to {
  opacity: 0;
}
</style>
