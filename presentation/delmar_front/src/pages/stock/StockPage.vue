<script setup>
import { computed, onMounted, ref } from 'vue'
import { FolderOpen, ChevronRight } from '@primeicons/vue'
import { useCajasStore } from '@/stores/cajas'
import { useAbrirNuevo } from '@/composables/useAbrirNuevo'
import SearchInput from '@/components/SearchInput.vue'
import NewCajaDialog from './NewCajaDialog.vue'

const cajasStore = useCajasStore()
const showNewCaja = ref(false)
const searchQuery = ref('')

useAbrirNuevo(showNewCaja)

// Se busca también por categoría porque es lo que agrupa a las cajas entre sí:
// escribir "lácteos" trae todas las de esa familia sin recordar sus nombres.
const cajasFiltradas = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()
  if (!query) return cajasStore.cajas
  return cajasStore.cajas.filter((caja) =>
    `${caja.nombre} ${caja.categoria_nombre ?? ''}`.toLowerCase().includes(query),
  )
})

// El store sobrevive al cambio de ruta, así que al volver a la pestaña las
// cajas ya están en pantalla mientras se revalidan. El loader es sólo para la
// primera carga; el error, sólo si no hay nada viejo que mostrar.
const cargaInicial = computed(() => cajasStore.loading && !cajasStore.cajas.length)
const errorSinDatos = computed(() => cajasStore.error && !cajasStore.cajas.length)

onMounted(() => {
  cajasStore.fetchCajas()
})
</script>

<template>
  <div class="flex flex-col gap-4">
    <!-- "Caja" no es un término obvio: acá se aclara que agrupa las variantes
         de un mismo insumo, no un envase físico. -->
    <p class="text-sm text-u-primary-500">
      Cada caja agrupa las marcas y formatos de un mismo insumo. Entra a una para ver sus
      variantes.
    </p>

    <p v-if="errorSinDatos" class="text-red-600">No se pudieron cargar las cajas.</p>
    <p v-else-if="cargaInicial" class="text-u-primary-500">Cargando cajas...</p>
    <p v-else-if="!cajasStore.cajas.length" class="text-u-primary-500">No hay cajas cargadas.</p>

    <template v-else>
      <!-- Con pocas cajas el buscador es ruido: aparece cuando la lista crece. -->
      <SearchInput
        v-if="cajasStore.cajas.length > 4"
        v-model="searchQuery"
        placeholder="Buscar por nombre o categoría..."
      />

      <p v-if="!cajasFiltradas.length" class="text-sm text-u-primary-500">
        Ninguna caja coincide con la búsqueda.
      </p>

      <div
        class="grid grid-cols-1 gap-2 transition-opacity sm:grid-cols-2 lg:grid-cols-3"
        :class="{ 'opacity-60': cajasStore.loading }"
      >
        <RouterLink
          v-for="caja in cajasFiltradas"
          :key="caja.id"
          :to="{ name: 'caja-detalle', params: { id: caja.id } }"
          class="block min-w-0"
        >
          <Card class="rounded-2xl! shadow-sm!">
            <template #content>
              <div class="flex items-center gap-3">
                <!-- 10%: el rosa aparece sólo en el ícono y el chevron. -->
                <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-u-primary-100 text-u-primary-900">
                  <FolderOpen :size="24" />
                </span>
                <div class="min-w-0 flex-1">
                  <p class="truncate text-base font-medium text-u-primary-900">{{ caja.nombre }}</p>
                </div>
                <ChevronRight class="shrink-0 text-u-primary-300" :size="24" />
              </div>
            </template>
          </Card>
        </RouterLink>
      </div>
    </template>

    <NewCajaDialog v-model:visible="showNewCaja" />
  </div>
</template>
