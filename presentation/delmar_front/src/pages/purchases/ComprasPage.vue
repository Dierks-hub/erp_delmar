<script setup>
import { computed, onMounted, ref } from 'vue'
import { Box, SearchMinus, Pencil } from '@primeicons/vue'
import { push } from 'notivue'

import { useComprasStore } from '@/stores/compras'
import { formatCurrency, formatDate } from '@/utils/general'
import Icons from '@/assets/icon/Icons.vue'
import CardSkeleton from '@/components/CardSkeleton.vue'
import SearchInput from '@/components/SearchInput.vue'
import NewCompraDialog from './NewCompraDialog.vue'
import { useAppConfirm } from '@/composables/useConfirmDialog'

const comprasStore = useComprasStore()
const confirm = useAppConfirm()

const showCompraDialog = ref(false)
const searchQuery = ref('')
const editingCompra = ref(null)
const abriendoId = ref(null)

function abrirNueva() {
  editingCompra.value = null
  showCompraDialog.value = true
}

async function abrirEdicion(compra) {
  abriendoId.value = compra.id
  try {
    editingCompra.value = await comprasStore.fetchCompraById(compra.id)
    showCompraDialog.value = true
  } catch (e) {
    confirm.avisarError(e, 'No se pudo abrir la compra.')
  } finally {
    abriendoId.value = null
  }
}

const comprasFiltradas = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()
  if (!query) return comprasStore.compras
  return comprasStore.compras.filter((compra) => compra.proveedor_nombre.toLowerCase().includes(query))
})

const cargaInicial = computed(() => comprasStore.loading && !comprasStore.compras.length)
const errorSinDatos = computed(() => comprasStore.error && !comprasStore.compras.length)

onMounted(() => {
  comprasStore.fetchCompras()
})
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="flex flex-row gap-2">
      <Button class="ml-auto" rounded @click="abrirNueva">
        <Icons name="add" size="16px"></Icons>
        Nueva
      </Button>
    </div>

    <SearchInput v-if="comprasStore.compras.length > 4" v-model="searchQuery" placeholder="Buscar por proveedor..." />

    <p v-if="errorSinDatos" class="text-u-danger-500">No se pudieron cargar las compras.</p>
    <div v-else-if="cargaInicial" class="flex flex-col gap-2">
      <CardSkeleton :cantidad="4" />
    </div>


    <div v-else-if="!comprasStore.compras.length" class="flex flex-col items-center justify-center gap-2 p-10">
      <Box class="text-tinta-suave" :size="40" />
      <p class="font-medium text-tinta-suave">Todavía no registraste ninguna compra</p>
      <p class="text-sm text-tinta-tenue">Usa el botón "Nueva" para cargar la primera</p>
    </div>

    <div v-else-if="!comprasFiltradas.length" class="flex flex-col items-center justify-center gap-2 p-10">
      <SearchMinus class="text-tinta-suave" :size="40" />
      <p class="font-medium text-tinta-suave">Ninguna compra coincide con la búsqueda</p>
    </div>

    <div v-else class="flex flex-col gap-2 transition-opacity" :class="{ 'opacity-60': comprasStore.loading }">
      <div v-for="compra in comprasFiltradas" :key="compra.id" class="flex items-center justify-between gap-3 rounded-2xl bg-superficie px-3 py-2 shadow-sm">
        <div class="flex min-w-0 flex-col">
          <span class="truncate text-sm font-semibold text-tinta">{{ compra.proveedor_nombre }}</span>
          <span class="truncate text-xs text-tinta-suave">{{ formatDate(compra.fecha_compra) }}</span>
        </div>

        <div class="flex shrink-0 items-center gap-1">
          <span class="text-sm font-semibold text-tinta">{{ formatCurrency(compra.total) }}</span>
          <button
            type="button"
            class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-tinta-suave transition-colors hover:bg-tinta/10 disabled:opacity-40"
            :aria-label="`Corregir la compra a ${compra.proveedor_nombre}`"
            :disabled="abriendoId === compra.id"
            @click="abrirEdicion(compra)"
          >
            <Pencil :size="14" />
          </button>
        </div>
      </div>
    </div>

    <NewCompraDialog v-model:visible="showCompraDialog" :compra="editingCompra" />
  </div>
</template>
