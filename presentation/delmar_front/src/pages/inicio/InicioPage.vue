<script setup>
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Box } from '@primeicons/vue'

import { useDashboardStore } from '@/stores/dashboard'

const router = useRouter()
const dashboardStore = useDashboardStore()

onMounted(() => {
  dashboardStore.fetchResumen()
})

const resumen = computed(() => dashboardStore.resumen)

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
  return new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0)
}

function formatDate(value) {
  if (!value) return ''
  return new Intl.DateTimeFormat('es-CL', { day: '2-digit', month: 'short' }).format(new Date(value))
}

function formatNumber(value) {
  return new Intl.NumberFormat('es-CL').format(Number(value) || 0)
}

function irAPedidos() {
  router.push({ name: 'pedidos' })
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <p v-if="dashboardStore.error" class="text-red-600">No se pudo cargar el resumen.</p>
    <p v-else-if="dashboardStore.loading" class="text-gray-500">Cargando resumen...</p>

    <template v-else-if="resumen">
      <!-- Métricas principales -->
      <div class="grid grid-cols-2 gap-3">
        <div class="flex flex-col gap-1 rounded-2xl bg-u-primary-900 p-4 text-white shadow-sm">
          <span class="text-xs opacity-80">Vendido hoy</span>
          <span class="text-2xl font-semibold">{{ formatCurrency(resumen.hoy.total) }}</span>
          <span class="text-xs opacity-80">
            {{ resumen.hoy.pedidos }}
            {{ resumen.hoy.pedidos === 1 ? 'pedido' : 'pedidos' }}
          </span>
        </div>

        <div class="flex flex-col gap-1 rounded-2xl bg-white p-4 shadow-sm">
          <span class="text-xs text-gray-500">Vendido este mes</span>
          <span class="text-2xl font-semibold text-u-primary-900">
            {{ formatCurrency(resumen.mes.total) }}
          </span>
          <span class="text-xs text-gray-500">
            {{ resumen.mes.pedidos }}
            {{ resumen.mes.pedidos === 1 ? 'pedido' : 'pedidos' }}
          </span>
        </div>
      </div>

      <div class="grid grid-cols-2 gap-3">
        <div class="flex flex-col gap-1 rounded-2xl bg-white p-4 shadow-sm">
          <span class="text-xs text-gray-500">Ganancia del mes</span>
          <span class="text-lg font-semibold text-u-success-600">
            {{ formatCurrency(resumen.mes.ganancia) }}
          </span>
          <span class="text-xs text-gray-400"> Costo insumos {{ formatCurrency(resumen.mes.costo_insumos) }} </span>
        </div>

        <button type="button" class="flex flex-col gap-1 rounded-2xl bg-white p-4 text-left shadow-sm" @click="irAPedidos">
          <span class="text-xs text-gray-500">Pedidos pendientes</span>
          <span class="text-lg font-semibold text-u-warn-600">{{ resumen.pendientes }}</span>
          <span class="text-xs text-gray-400">Ver todos</span>
        </button>
      </div>

      <!-- Próximas entregas -->
      <div v-if="resumen.proximas_entregas.length" class="flex flex-col gap-2">
        <h2 class="text-sm font-semibold text-u-primary-900">Próximas entregas</h2>
        <div class="flex flex-col gap-2">
          <div v-for="pedido in resumen.proximas_entregas" :key="pedido.id" class="flex items-center justify-between gap-2 rounded-2xl bg-white p-3 shadow-sm">
            <div class="flex min-w-0 flex-col">
              <span class="truncate text-sm font-medium text-gray-700">
                {{ pedido.cliente_nombre ?? 'Venta de mostrador' }}
              </span>
              <span class="text-xs text-gray-500">{{ formatDate(pedido.fecha_entrega) }}</span>
            </div>
            <span class="shrink-0 text-sm font-semibold text-gray-700">
              {{ formatCurrency(pedido.total) }}
            </span>
          </div>
        </div>
      </div>

      <!-- Insumos por reponer -->
      <div v-if="resumen.stock_bajo.length" class="flex flex-col gap-2">
        <h2 class="text-sm font-semibold text-u-primary-900">Insumos por reponer</h2>
        <div class="flex flex-col gap-2">
          <div v-for="insumo in resumen.stock_bajo" :key="insumo.id" class="flex items-center justify-between gap-2 rounded-2xl bg-u-danger-50 p-3">
            <span class="truncate text-sm font-medium text-gray-700">{{ insumo.nombre }}</span>
            <span class="shrink-0 text-xs text-u-danger-600">
              quedan {{ formatNumber(insumo.stock_actual) }} · mínimo
              {{ formatNumber(insumo.stock_minimo) }}
            </span>
          </div>
        </div>
      </div>

      <!-- Últimos pedidos -->
      <div class="flex flex-col gap-2">
        <h2 class="text-sm font-semibold text-u-primary-900">Últimos pedidos</h2>

        <div v-if="!resumen.ultimos_pedidos.length" class="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-gray-300 p-6">
          <Box class="text-gray-400" :size="32" />
          <p class="text-sm text-gray-500">Todavía no hay pedidos registrados</p>
          <p class="text-xs text-gray-400">Usa el botón "+" para registrar el primero</p>
        </div>

        <div v-else class="flex flex-col gap-2">
          <div v-for="pedido in resumen.ultimos_pedidos" :key="pedido.id" class="flex items-center justify-between gap-2 rounded-2xl bg-white p-3 shadow-sm">
            <div class="flex min-w-0 flex-col gap-1">
              <span class="truncate text-sm font-medium text-gray-700">
                {{ pedido.cliente_nombre ?? 'Venta de mostrador' }}
              </span>
              <span class="text-xs text-gray-500">{{ formatDate(pedido.fecha) }}</span>
            </div>
            <div class="flex shrink-0 items-center gap-2">
              <Tag :severity="severidad(pedido.estado_codigo)" :value="pedido.estado_nombre" rounded />
              <span class="text-sm font-semibold text-gray-700">
                {{ formatCurrency(pedido.total) }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>
