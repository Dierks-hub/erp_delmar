<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft } from '@primeicons/vue'
import Icon from '@/assets/icon/Icons.vue'
import MenuDrawer from './MenuDrawer.vue'

defineProps({
  title: {
    type: String,
    default: '',
  },
})

const router = useRouter()
const route = useRoute()
const drawerVisible = ref(false)

const rutaVolver = computed(() => route.meta.back ?? null)

function volver() {
  if (window.history.state?.back) router.back()
  else router.push({ name: rutaVolver.value })
}
</script>

<template>
  <nav class="sticky top-0 z-40 flex flex-row items-center gap-6 h-auto py-4 w-full bg-fondo px-4 mb-4">
    <button
      v-if="rutaVolver"
      type="button"
      class="-mr-3 -ml-2 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-tinta transition-colors hover:bg-tinta/5"
      aria-label="Volver"
      @click="volver"
    >
      <ArrowLeft :size="20" />
    </button>

    <span v-if="title" class="min-w-0 flex-1 truncate text-2xl font-semibold text-tinta font-title-poppins">{{ title }}</span>
    <div v-else class="flex-1"></div>

    <button type="button" class="text-tinta" aria-label="Menú" @click="drawerVisible = true">
      <Icon name="menu" size="24px" />
    </button>

    <MenuDrawer v-model:visible="drawerVisible" />
  </nav>
</template>
