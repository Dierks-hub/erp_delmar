<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { storeToRefs } from 'pinia'

import { publicApi } from '@/api/publicApi'
import { useConnectionStore } from '@/stores/connection'

const connectionStore = useConnectionStore()
const { isBackendDown } = storeToRefs(connectionStore)

const POLL_INTERVAL_MS = 5000

const checking = ref(true)
let pollTimer = null

async function checkConnection() {
  try {
    await publicApi.get('/test')
  } catch {
    // el interceptor de la api ya marca el store como caído
  } finally {
    checking.value = false
  }
}

onMounted(async () => {
  await checkConnection()
  pollTimer = setInterval(checkConnection, POLL_INTERVAL_MS)
})

onUnmounted(() => {
  clearInterval(pollTimer)
})
</script>

<template>
  <div
    v-if="isBackendDown"
    class="flex flex-col items-center justify-center min-h-screen bg-light font-family"
  >
    <div class="relative aspect-video w-full p-5">
      <img
        class="w-full h-full object-contain"
        src="/images/background/error_index_bg.png"
        alt="background 404"
      />
      <img
        class="absolute inset-0 w-full h-full p-10 object-cover pulse-shadow"
        src="/images/moving-image/error_index.png"
        alt="moving image 404"
      />
    </div>
    <h1 class="text-xl">El backend no responde.</h1>
  </div>

  <slot v-else />
</template>

<style scoped>
.pulse-shadow {
    animation: pulse-shadow 2s ease-in-out infinite;
}

@keyframes pulse-shadow {
    0%, 100% {
        filter: drop-shadow(0 0 8px rgba(219, 39, 39, 0.3));
    }
    50% {
        filter: drop-shadow(0 0 24px rgba(219, 39, 119, 0.7));
    }
}
</style>
