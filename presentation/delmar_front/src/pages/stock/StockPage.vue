<script setup>
import { computed, onMounted, ref } from 'vue'
import { useCajasStore } from '@/stores/cajas'
import Icons from '@/assets/icon/Icons.vue'
import CajaCard from '@/components/CajaCard.vue'
import CardSkeleton from '@/components/CardSkeleton.vue'
import SearchInput from '@/components/SearchInput.vue'
import NewCajaDialog from './NewCajaDialog.vue'

const cajasStore = useCajasStore()
const showNewCaja = ref(false)
const searchQuery = ref('')


const cajasFiltradas = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()
  if (!query) return cajasStore.cajas
  return cajasStore.cajas.filter((caja) => `${caja.nombre} ${caja.categoria_nombre ?? ''}`.toLowerCase().includes(query))
})

const cargaInicial = computed(() => cajasStore.loading && !cajasStore.cajas.length)
const errorSinDatos = computed(() => cajasStore.error && !cajasStore.cajas.length)

onMounted(() => {
  cajasStore.fetchCajas()
})
</script>

<template>
  <div class="flex flex-col gap-4">

    <div class="flex flex-row gap-2">
      <Button class="ml-auto" rounded @click="showNewCaja = true">
        <Icons name="add" size="16px"></Icons>
        Nueva
      </Button>
    </div>

    <p v-if="errorSinDatos" class="text-u-danger-500">No se pudieron cargar las cajas.</p>
    <div v-else-if="cargaInicial" class="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
      <CardSkeleton :cantidad="6" con-icono />
    </div>

    <p v-else-if="!cajasStore.cajas.length" class="text-tinta-suave">Usa el botón "Nueva" para crear la primera caja.</p>

    <template v-else>
      <SearchInput v-if="cajasStore.cajas.length > 4" v-model="searchQuery" placeholder="Buscar por nombre o categoría..." />

      <p v-if="!cajasFiltradas.length" class="text-sm text-tinta-suave">Ninguna caja coincide con la búsqueda.</p>

      <div class="grid grid-cols-1 gap-2 transition-opacity sm:grid-cols-2 lg:grid-cols-3" :class="{ 'opacity-60': cajasStore.loading }">
        <RouterLink v-for="caja in cajasFiltradas" :key="caja.id" :to="{ name: 'caja-detalle', params: { id: caja.id } }" class="block min-w-0">
          <CajaCard :caja="caja" />
        </RouterLink>
      </div>
    </template>

    <NewCajaDialog v-model:visible="showNewCaja" />
  </div>
</template>
