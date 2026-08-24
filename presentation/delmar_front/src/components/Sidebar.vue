<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Plus } from '@primeicons/vue'
import Icon from '@/assets/icon/Icons.vue'

const router = useRouter()
const route = useRoute()

const routes = computed(() => {
  const routesFiltered = router.getRoutes().filter((r) => r.meta.sidebar === true)
  return routesFiltered.sort((a, b) => a.meta.order - b.meta.order)
})

const mainRoutes = computed(() => routes.value.filter((r) => !r.meta.featured))
const ordenNuevo = 1.5

const items = computed(() => [...mainRoutes.value.map((ruta) => ({ ruta, orden: ruta.meta.order })), { ruta: null, orden: ordenNuevo }].sort((a, b) => a.orden - b.orden))

const activeIndex = computed(() => items.value.findIndex((item) => item.ruta?.name === route.name))

const listRef = ref(null)
const itemRefs = ref([])
const pillStyle = ref({ opacity: 0 })
const ready = ref(false)

function setItemRef(el, index) {
  if (el) itemRefs.value[index] = el
}

const holguraPill = 12

function updatePill() {
  const el = itemRefs.value[activeIndex.value]
  if (activeIndex.value === -1 || !el) {
    pillStyle.value = { ...pillStyle.value, opacity: 0 }
    return
  }
  pillStyle.value = {
    opacity: 1,
    width: `${el.offsetWidth + holguraPill * 2}px`,
    height: `${el.offsetHeight}px`,
    transform: `translate(${el.offsetLeft - holguraPill}px, ${el.offsetTop}px)`,
  }
}

let observer = null

onMounted(async () => {
  await nextTick()
  updatePill()

  requestAnimationFrame(() => (ready.value = true))

  if (listRef.value && 'ResizeObserver' in window) {
    observer = new ResizeObserver(updatePill)
    observer.observe(listRef.value)
  }
})

onBeforeUnmount(() => {
  observer?.disconnect()
})

watch(activeIndex, async () => {
  await nextTick()
  updatePill()
})

function nuevoPedido() {
  router.push({ name: 'pedidos', query: { nuevo: '1' } })
}
</script>

<template>
  <div class="fixed bottom-3 left-0 z-50 w-full">
    <nav class="relative flex items-center justify-center px-4 text-xs">
      <!-- El vidrio se apoya en la superficie del tema: blanco translúcido en
           claro, gris oscuro translúcido en oscuro. -->
      <div ref="listRef" class="relative flex h-15 items-center gap-3 rounded-full border border-borde/60 bg-superficie/50 px-4 py-1 shadow-lg shadow-black/5 backdrop-blur-xl backdrop-saturate-150">
        <!-- La píldora se tiñe con la tinta al 10%: se oscurece sobre claro y se
             aclara sobre oscuro, sin necesitar dos colores. -->
        <span class="pointer-events-none absolute top-0 left-0 rounded-full bg-tinta/10" :class="{ 'nav-pill': ready }" :style="pillStyle" />

        <div v-for="(item, index) in items" :key="item.ruta?.name ?? 'nuevo'" :ref="(el) => setItemRef(el, index)" class="relative z-10 flex h-full items-center justify-center">
          <RouterLink v-if="item.ruta" :to="{ name: item.ruta.name }">
            <span :class="[index === activeIndex ? 'text-tinta' : 'text-tinta-tenue', 'flex flex-col items-center justify-center gap-1 rounded-4xl px-5 py-5 transition-colors duration-300']">
              <Icon :name="item.ruta.meta.icon" size="24px" :filled="index === activeIndex" />
              <span class="sr-only">{{ item.ruta.meta.label }}</span>
            </span>
          </RouterLink>
          <!-- Invertido respecto a la superficie: casi negro sobre claro y casi
               blanco sobre oscuro. Un botón fijo en negro se perdería contra el
               fondo del tema oscuro. -->
          <button v-else type="button" class="mx-3 flex h-11 w-11 items-center justify-center rounded-full bg-tinta text-superficie shadow-sm transition-transform duration-200 active:scale-95" aria-label="Nuevo pedido" @click="nuevoPedido">
            <Plus :size="22" />
          </button>
        </div>
      </div>
    </nav>
  </div>
</template>

<style scoped>
.nav-pill {
  transition:
    transform 380ms cubic-bezier(0.34, 1.4, 0.64, 1),
    width 380ms cubic-bezier(0.34, 1.4, 0.64, 1),
    height 380ms cubic-bezier(0.34, 1.4, 0.64, 1),
    opacity 200ms ease;
}
</style>
