<script setup>
import { computed, onMounted, ref } from 'vue'
import { Box, ChevronRight, SearchMinus, SlidersH } from '@primeicons/vue'

import { usePedidosStore } from '@/stores/pedidos'
import { useParametrosStore } from '@/stores/parametros'
import { useAbrirNuevo } from '@/composables/useAbrirNuevo'
import { formatCurrency, formatDate } from '@/utils/general'
import { colorEstado } from '@/utils/pedidos'
import Badge from '@/components/Badge.vue'
import CardSkeleton from '@/components/CardSkeleton.vue'
import SearchInput from '@/components/SearchInput.vue'
import NewPedidoDialog from './NewPedidoDialog.vue'

const pedidosStore = usePedidosStore()
const parametrosStore = useParametrosStore()

const showPedidoDialog = ref(false)
const searchQuery = ref('')

useAbrirNuevo(showPedidoDialog)

const filtrosVacios = () => ({ estados: [] })

const aplicados = ref(filtrosVacios())
const borrador = ref(filtrosVacios())
const filtroPanel = ref(null)

const estados = computed(() => parametrosStore.get('ESTADO_PEDIDO'))

const cantidadFiltros = computed(() => aplicados.value.estados.length)

function abrirFiltros(event) {
  borrador.value = { estados: [...aplicados.value.estados] }
  filtroPanel.value.toggle(event)
}

function aplicarFiltros() {
  aplicados.value = { ...borrador.value }
  filtroPanel.value?.hide()
}

function limpiarFiltros() {
  borrador.value = filtrosVacios()
  aplicados.value = filtrosVacios()
  filtroPanel.value?.hide()
}

const pedidosFiltrados = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()
  const { estados: filtrados } = aplicados.value

  return pedidosStore.pedidos.filter((pedido) => {
    if (query) {
      const texto = `${pedido.cliente_nombre ?? 'venta de mostrador'} ${pedido.canal_nombre ?? ''}`.toLowerCase()
      if (!texto.includes(query)) return false
    }
    if (filtrados.length && !filtrados.includes(pedido.estado_codigo)) return false
    return true
  })
})

const cargaInicial = computed(() => pedidosStore.loading && !pedidosStore.pedidos.length)
const errorSinDatos = computed(() => pedidosStore.error && !pedidosStore.pedidos.length)

onMounted(() => {
  pedidosStore.fetchPedidos()
  parametrosStore.fetchTipo('ESTADO_PEDIDO')
})
</script>

<template>
  <div class="flex flex-col gap-4">
    <SearchInput v-model="searchQuery" placeholder="Buscar por cliente o canal...">
      <template #acciones>
        <button
          type="button"
          class="absolute top-1/2 right-1 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full transition-colors"
          :class="cantidadFiltros ? 'text-tinta hover:bg-tinta/10' : 'text-tinta-suave hover:bg-tinta/5'"
          :aria-label="cantidadFiltros ? `Filtrar pedidos (${cantidadFiltros} activos)` : 'Filtrar pedidos'"
          @click="abrirFiltros"
        >
          <SlidersH :size="18" />
          <span v-if="cantidadFiltros" class="absolute top-0.5 right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-tinta text-[10px] font-bold text-superficie">
            {{ cantidadFiltros }}
          </span>
        </button>
      </template>
    </SearchInput>

    <Popover ref="filtroPanel" class="max-sm:left-4! max-sm:right-4! max-sm:w-auto! sm:w-72! rounded-2xl!">
      <div class="flex flex-col gap-3">
        <div class="flex flex-col gap-1">
          <label class="text-sm font-medium" for="filtro-estado">Estado</label>
          <MultiSelect
            id="filtro-estado"
            v-model="borrador.estados"
            :options="estados"
            optionLabel="nombre"
            optionValue="codigo"
            placeholder="Todos"
            :maxSelectedLabels="2"
            selectedItemsLabel="{0} estados"
            :loading="parametrosStore.loading"
            class="rounded-2xl!"
            fluid
          />
        </div>

        <Divider class="my-1!" />

        <div class="flex justify-end gap-2">
          <Button label="Limpiar" severity="secondary" outlined rounded type="button" @click="limpiarFiltros" />
          <Button label="Aplicar" rounded type="button" @click="aplicarFiltros" />
        </div>
      </div>
    </Popover>

    <p v-if="errorSinDatos" class="text-u-danger-500">No se pudieron cargar los pedidos.</p>
    <!-- Una columna, igual que la lista real. Sin ícono: la fila del pedido
         parte con el nombre del cliente, no con un avatar. -->
    <div v-else-if="cargaInicial" class="flex flex-col gap-2">
      <CardSkeleton :cantidad="5" />
    </div>


    <div v-else-if="!pedidosStore.pedidos.length" class="flex flex-col items-center justify-center gap-2 p-10">
      <Box class="text-tinta-suave" :size="40" />
      <p class="font-medium text-tinta-suave">Todavía no registraste ningún pedido</p>
      <p class="text-sm text-tinta-tenue">Usa el botón "+" para registrar el primero</p>
    </div>

    <div v-else-if="!pedidosFiltrados.length" class="flex flex-col items-center justify-center gap-2 p-10">
      <SearchMinus class="text-tinta-suave" :size="40" />
      <p class="font-medium text-tinta-suave">Ningún pedido coincide con la búsqueda</p>
      <Button v-if="cantidadFiltros" label="Limpiar filtros" severity="secondary" text @click="limpiarFiltros" />
    </div>

    <div v-else class="flex flex-col gap-2 transition-opacity" :class="{ 'opacity-60': pedidosStore.loading }">
      <RouterLink v-for="pedido in pedidosFiltrados" :key="pedido.id" :to="{ name: 'pedido-detalle', params: { id: pedido.id } }" class="flex items-center justify-between gap-3 rounded-2xl bg-superficie px-3 py-2 shadow-sm">
        <div class="flex min-w-0 flex-col gap-0.5">
          <span class="truncate text-sm font-semibold text-tinta">
            {{ pedido.cliente_nombre ?? 'Venta de mostrador' }}
          </span>
          <span class="flex items-center gap-1.5 truncate text-xs text-tinta-suave">
            <Badge :color="colorEstado(pedido.estado_codigo)" variant="dot">{{ pedido.estado_nombre }}</Badge>
            {{ formatDate(pedido.fecha) }}
          </span>
        </div>

        <div class="flex shrink-0 items-center gap-1">
          <span class="text-sm font-semibold text-tinta">{{ formatCurrency(pedido.total) }}</span>
          <ChevronRight class="shrink-0 text-tinta-tenue" :size="20" />
        </div>
      </RouterLink>
    </div>

    <NewPedidoDialog v-model:visible="showPedidoDialog" />
  </div>
</template>
