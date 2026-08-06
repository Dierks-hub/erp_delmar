<script setup>
import { computed, onMounted, ref } from 'vue'
import { push } from 'notivue'
import { Box, Times } from '@primeicons/vue'

import { usePedidosStore } from '@/stores/pedidos'
import { useAppConfirm } from '@/composables/useConfirmDialog'
import { useAbrirNuevo } from '@/composables/useAbrirNuevo'
import NewPedidoDialog from './NewPedidoDialog.vue'

const pedidosStore = usePedidosStore()
const confirm = useAppConfirm()

const showPedidoDialog = ref(false)
const filtroEstado = ref(null)

useAbrirNuevo(showPedidoDialog)

const estadosDisponibles = computed(() => {
  const codigos = new Map()
  for (const pedido of pedidosStore.pedidos) {
    if (pedido.estado_codigo) codigos.set(pedido.estado_codigo, pedido.estado_nombre)
  }
  return [...codigos].map(([codigo, nombre]) => ({ codigo, nombre }))
})

const pedidosFiltrados = computed(() => {
  if (!filtroEstado.value) return pedidosStore.pedidos
  return pedidosStore.pedidos.filter((p) => p.estado_codigo === filtroEstado.value)
})

// Los estados vienen del catálogo, así que mapeamos por código y no por nombre.
const severidadPorEstado = {
  PENDIENTE: 'warn',
  PAGADO: 'info',
  ENTREGADO: 'success',
  ANULADO: 'danger',
}

function severidad(codigo) {
  return severidadPorEstado[codigo] ?? 'secondary'
}

function formatCurrency(value) {
  return new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' }).format(Number(value) || 0)
}

function formatDate(value) {
  if (!value) return ''
  return new Intl.DateTimeFormat('es-CL', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(value))
}

function confirmAnular(pedido) {
  confirm.ask({
    header: 'Anular pedido',
    severity: 'danger',
    confirmar: 'Sí, anular el pedido',
    cancelar: 'No, dejarlo como está',
    message: `¿Seguro que quieres anular el pedido de ${pedido.cliente_nombre ?? 'mostrador'} por ${formatCurrency(pedido.total)}? El pedido queda en el historial pero marcado como anulado.`,
    accept: async () => {
      try {
        await pedidosStore.anularPedido(pedido.id)
        push.success('Pedido anulado.')
      } catch (e) {
        push.error(e.response?.data?.message ?? 'No se pudo anular el pedido.')
      }
    },
  })
}

onMounted(() => {
  pedidosStore.fetchPedidos()
})
</script>

<template>
  <div class="flex flex-col gap-4">
    <SelectButton v-if="estadosDisponibles.length > 1" v-model="filtroEstado" :options="estadosDisponibles" optionLabel="nombre" optionValue="codigo" size="small" />

    <p v-if="pedidosStore.error" class="text-red-600">No se pudieron cargar los pedidos.</p>
    <p v-else-if="pedidosStore.loading" class="text-gray-500">Cargando pedidos...</p>

    <div v-else-if="!pedidosStore.pedidos.length" class="flex flex-col items-center justify-center gap-2 p-10">
      <Box class="text-gray-500" :size="40" />
      <p class="font-medium text-gray-500">Todavía no registraste ningún pedido</p>
      <p class="text-sm text-gray-400">Usa el botón "+" para registrar el primero</p>
    </div>

    <div v-else class="flex flex-col gap-2">
      <!-- Dos filas en vez de tres: el estado se movió junto a la fecha y el
           canal, que antes ocupaba un renglón propio por ser un Tag de bloque. -->
      <div v-for="pedido in pedidosFiltrados" :key="pedido.id" class="flex items-center justify-between gap-3 rounded-2xl bg-white px-3 py-2 shadow-sm">
        <div class="flex min-w-0 flex-col">
          <span class="truncate text-sm font-semibold text-u-primary-900">
            {{ pedido.cliente_nombre ?? 'Venta de mostrador' }}
          </span>
          <span class="flex items-center gap-1.5 truncate text-xs text-u-primary-500">
            <Tag
              :severity="severidad(pedido.estado_codigo)"
              :value="pedido.estado_nombre"
              class="px-1.5! py-0! text-[10px]!"
            />
            {{ formatDate(pedido.fecha) }}
            <template v-if="pedido.canal_nombre"> · {{ pedido.canal_nombre }}</template>
          </span>
        </div>

        <div class="flex shrink-0 items-center gap-1">
          <span class="text-sm font-semibold text-u-primary-900">{{ formatCurrency(pedido.total) }}</span>
          <!-- Botón propio y no el de PrimeVue: el suyo trae un padding que
               vuelve a estirar la altura de la fila. -->
          <button
            v-if="pedido.estado_codigo !== 'ANULADO'"
            type="button"
            class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-u-danger-600 transition-colors hover:bg-u-danger-50"
            aria-label="Anular pedido"
            @click="confirmAnular(pedido)"
          >
            <Times :size="14" />
          </button>
        </div>
      </div>
    </div>

    <NewPedidoDialog v-model:visible="showPedidoDialog" />
  </div>
</template>
