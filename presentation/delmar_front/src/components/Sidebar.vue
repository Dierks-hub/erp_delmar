<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ChevronUp } from '@primeicons/vue'
import Icon from '@/assets/icon/Icons.vue'

const router = useRouter()
const route = useRoute()

const routes = computed(() => {
  const routesFiltered = router.getRoutes().filter((r) => r.meta.sidebar === true)
  return routesFiltered.sort((a, b) => a.meta.order - b.meta.order)
})

const mainRoutes = computed(() => routes.value.filter((r) => !r.meta.featured))

const activeIndex = computed(() => mainRoutes.value.findIndex((r) => r.name === route.name))

const listRef = ref(null)
const itemRefs = ref([])
const pillStyle = ref({ opacity: 0 })
const ready = ref(false)

function setItemRef(el, index) {
  if (el) itemRefs.value[index] = el
}

// Cuánto sobresale el fondo activo a cada lado del ítem. Sin esto queda del
// ancho justo del ícono y se ve como un cuadrado redondeado en vez de píldora.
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
    // La x se corre la misma holgura para que el ensanchado sea simétrico.
    transform: `translate(${el.offsetLeft - holguraPill}px, ${el.offsetTop}px)`,
  }
}

let observer = null

onMounted(async () => {
  await nextTick()
  updatePill()
  // Habilita la transición recién en el siguiente frame para que la posición
  // inicial no se anime desde el borde izquierdo.
  requestAnimationFrame(() => (ready.value = true))

  if (listRef.value && 'ResizeObserver' in window) {
    observer = new ResizeObserver(updatePill)
    observer.observe(listRef.value)
  }

  window.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  observer?.disconnect()
  window.removeEventListener('keydown', onKeydown)
})

watch(activeIndex, async () => {
  await nextTick()
  updatePill()
})

/* --- Menú de acciones rápidas del botón "+" --- */

const menuOpen = ref(false)

// `?nuevo=1` hace que la página de destino abra su modal de creación al llegar
// (lo consume el composable useAbrirNuevo).
const acciones = [
  { label: 'Nuevo pedido', icon: 'list_alt_add', to: { name: 'pedidos', query: { nuevo: '1' } } },
  { label: 'Nueva receta', icon: 'chef_hat', to: { name: 'recetas', query: { nuevo: '1' } } },
  { label: 'Nuevo insumo', icon: 'egg', to: { name: 'products', query: { nuevo: '1' } } },
  { label: 'Nueva caja', icon: 'inventory', to: { name: 'stock', query: { nuevo: '1' } } },
  {
    label: 'Nuevo cliente',
    icon: 'person_search',
    to: { name: 'clientes', query: { nuevo: '1' } },
  },
]

function toggleMenu() {
  menuOpen.value = !menuOpen.value
}

function onKeydown(event) {
  if (event.key === 'Escape') menuOpen.value = false
}

function irA(accion) {
  menuOpen.value = false
  router.push(accion.to)
}

// Al abrir entran de abajo hacia arriba; al cerrar, en el orden inverso.
function delayDe(index) {
  const paso = 45
  return menuOpen.value ? `${(acciones.length - 1 - index) * paso}ms` : `${index * paso}ms`
}

// Cierra el menú si el usuario navega por cualquier otra vía.
watch(
  () => route.fullPath,
  () => (menuOpen.value = false),
)
</script>

<template>
  <div class="fixed bottom-3 left-0 z-50 w-full">
    <Transition name="backdrop">
      <div v-if="menuOpen" class="fixed inset-0 bg-black/20 backdrop-blur-[2px]" aria-hidden="true" @click="menuOpen = false" />
    </Transition>

    <nav class="relative flex items-center gap-3 px-4 text-xs">
      <div ref="listRef" class="relative h-15 min-w-0 flex-1 flex items-center justify-around rounded-full border border-white/60 bg-white/40 px-1 py-1 shadow-lg shadow-black/5 backdrop-blur-xl backdrop-saturate-150">

        <span class="pointer-events-none absolute top-0 left-0 rounded-full bg-u-primary-200" :class="{ 'nav-pill': ready }" :style="pillStyle" />

        <div v-for="(item, index) in mainRoutes" :key="item.name" :ref="(el) => setItemRef(el, index)" class="relative z-10 flex h-full items-center justify-center">
          <RouterLink :to="{ name: item.name }">
            <span :class="[index === activeIndex ? 'text-u-primary-900' : 'text-u-primary-400', 'flex flex-col items-center justify-center gap-1 rounded-4xl px-5 py-5 transition-colors duration-300']">
              <Icon :name="item.meta.icon" size="24px" :filled="index === activeIndex" />
              <span class="sr-only">{{ item.meta.label }}</span>
            </span>
          </RouterLink>
        </div>
      </div>

      <div class="relative flex h-15 aspect-square shrink-0 items-center justify-center rounded-full border border-white/60 bg-white/40 p-2 shadow-lg shadow-black/5 backdrop-blur-xl backdrop-saturate-150">

        <div class="absolute right-0 bottom-full mb-3 flex flex-col items-stretch gap-2">
          <button
            v-for="(accion, index) in acciones"
            :key="accion.label"
            type="button"
            class="accion-item flex items-center gap-2 rounded-full border border-white/60 bg-white/80 py-2 pr-3 pl-4 whitespace-nowrap shadow-lg shadow-black/10 backdrop-blur-xl"
            :class="menuOpen ? 'accion-visible' : 'accion-oculta'"
            :style="{ transitionDelay: delayDe(index) }"
            :tabindex="menuOpen ? 0 : -1"
            :aria-hidden="!menuOpen"
            @click="irA(accion)"
          >
            <span class="text-dark">
              <Icon :name="accion.icon" size="24px" />
            </span>
            <span class="text-sm font-medium text-gray-700">{{ accion.label }}</span>
          </button>
        </div>

        <button
          type="button"
          class="flex h-full aspect-square items-center justify-center rounded-full text-gray-900 transition-colors duration-300"
          :class="{ 'bg-u-primary-100': menuOpen }"
          :aria-expanded="menuOpen"
          aria-label="Acciones rápidas"
          @click="toggleMenu"
        >
          <!-- La flecha apunta hacia arriba, que es de donde salen las acciones.
               Al abrir gira 180° y pasa a indicar "cerrar". -->
          <span class="inline-flex transition-transform duration-300 ease-out" :class="{ 'rotate-180': menuOpen }">
            <ChevronUp :size="26" />
          </span>
        </button>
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

.accion-item {
  transition:
    opacity 260ms ease,
    transform 260ms cubic-bezier(0.34, 1.4, 0.64, 1);
  transform-origin: right center;
}

.accion-oculta {
  opacity: 0;
  transform: translateY(0.75rem) scale(0.9);
  pointer-events: none;
}

.accion-visible {
  opacity: 1;
  transform: translateY(0) scale(1);
}

.backdrop-enter-active,
.backdrop-leave-active {
  transition: opacity 260ms ease;
}

.backdrop-enter-from,
.backdrop-leave-to {
  opacity: 0;
}
</style>
