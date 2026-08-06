<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft } from '@primeicons/vue'
import Icon from '@/assets/icon/Icons.vue'

defineProps({
  title: {
    type: String,
    default: '',
  },
})

const router = useRouter()
const route = useRoute()
const drawerVisible = ref(false)

const drawerRoutes = computed(() => router.getRoutes().filter((r) => r.meta.drawer === true))

const rutaVolver = computed(() => route.meta.back ?? null)

function volver() {
  if (window.history.state?.back) router.back()
  else router.push({ name: rutaVolver.value })
}
</script>

<template>
  <!-- sticky en vez de fixed: sigue ocupando su lugar en el flujo, así el
       contenido no queda tapado y no hace falta compensar con padding.
       El fondo es opaco porque el contenido pasa por debajo al scrollear. -->
  <nav class="sticky top-0 z-40 flex flex-row items-center gap-6 h-20 w-full bg-base-light px-4 mb-4">
    <button
      v-if="rutaVolver"
      type="button"
      class="-mr-3 -ml-2 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-u-primary-900 transition-colors hover:bg-black/5"
      aria-label="Volver"
      @click="volver"
    >
      <ArrowLeft :size="20" />
    </button>

    <span v-if="title" class="min-w-0 flex-1 truncate text-base font-semibold text-u-primary-900 font-title-poppins">{{ title }}</span>
    <div v-else class="flex-1"></div>

    <button type="button" class="text-u-primary-900" aria-label="Notificaciones">
      <Icon name="notification" size="24px" />
    </button>
    <button type="button" class="text-u-primary-900" aria-label="Menú" @click="drawerVisible = true">
      <Icon name="menu" size="24px" />
    </button>

    <Drawer v-model:visible="drawerVisible" header="Menú" position="right">
      <nav class="flex flex-col gap-1">
        <RouterLink v-for="route in drawerRoutes" :key="route.name" :to="{ name: route.name }" class="flex items-center gap-3 rounded-lg p-3 text-u-primary-900 hover:bg-u-primary-50" @click="drawerVisible = false">
          <Icon :name="route.meta.icon" size="16px" />
          <span>{{ route.meta.label }}</span>
        </RouterLink>
      </nav>
    </Drawer>
  </nav>
</template>
