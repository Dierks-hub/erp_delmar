<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { push } from 'notivue'
import { Truck, Shop, EllipsisV, ShoppingBag, Pencil, MoneyBill, Check, Undo, Times } from '@primeicons/vue'

import { usePedidosStore } from '@/stores/pedidos'
import { useParametrosStore } from '@/stores/parametros'
import { useClientesStore } from '@/stores/clientes'
import { useAppConfirm } from '@/composables/useConfirmDialog'
import { formatCurrency, formatDate, formatNumber } from '@/utils/general'
import { estadoPago, colorEstado } from '@/utils/pedidos'
// Import explícito porque PrimeVue también trae un Badge y el resolver lo
// engancharía solo: el componente local gana cuando está importado.
import Badge from '@/components/Badge.vue'
import ClienteCard from '@/components/ClienteCard.vue'
import RecetaCard from '@/components/RecetaCard.vue'
import NewPedidoDialog from './NewPedidoDialog.vue'
import RegistrarPagoDialog from './RegistrarPagoDialog.vue'

const route = useRoute()
const pedidosStore = usePedidosStore()
const parametrosStore = useParametrosStore()
const clientesStore = useClientesStore()
const confirm = useAppConfirm()

onMounted(() => {
  pedidosStore.fetchCurrentPedido(route.params.id)
  parametrosStore.fetchTipo('ESTADO_PEDIDO')
})

const pedido = computed(() => {
  const actual = pedidosStore.currentPedido
  return String(actual?.id) === String(route.params.id) ? actual : null
})

watch(
  () => pedido.value?.cliente_id,
  (clienteId) => {
    if (clienteId) clientesStore.fetchCurrentCliente(clienteId)
  },
  { immediate: true },
)

const cliente = computed(() => {
  const actual = clientesStore.currentCliente
  return String(actual?.id) === String(pedido.value?.cliente_id) ? actual : null
})
const anulado = computed(() => pedido.value?.estado_codigo === 'ANULADO')

const iconoEntrega = computed(() => {
  const codigo = pedido.value?.tipo_entrega_codigo
  if (!codigo) return null
  return codigo === 'DESPACHO' ? Truck : Shop
})

const errorSinDatos = computed(() => pedidosStore.currentPedidoError && !pedido.value)
const cargando = computed(() => !pedido.value && !pedidosStore.currentPedidoError)

const estadosDisponibles = computed(() => parametrosStore.get('ESTADO_PEDIDO').filter((estado) => estado.codigo !== 'ANULADO' && estado.id !== pedido.value?.estado_id))

const pago = computed(() => estadoPago(pedido.value))

// La línea del pedido ya trae su copia de la receta: nombre, foto y el precio
// congelado al vender. La card se arma con eso y no yendo a buscar la receta
// actual, porque mostrar el precio de hoy sería mentir sobre lo que se cobró.
function recetaDeLinea(linea) {
  return {
    id: linea.receta_id,
    nombre: linea.receta_nombre,
    foto: linea.receta_foto,
    precio_venta: linea.precio_unitario,
  }
}

const showPagoDialog = ref(false)
const showEditDialog = ref(false)
const menu = ref(null)

// Volver a pendiente es deshacer una entrega, de ahí la flecha de vuelta.
const iconosEstado = { ENTREGADO: Check, PENDIENTE: Undo }

function iconoEstado(codigo) {
  return iconosEstado[codigo] ?? Check
}

const accionesPedido = [
  { label: 'Editar pedido', icono: Pencil, command: () => (showEditDialog.value = true) },
  { separator: true },
  { label: 'Anular pedido', icono: Times, class: 'text-u-danger-600 dark:text-u-danger-400', command: confirmAnular },
]

async function cambiarEstado(estado) {
  try {
    await pedidosStore.cambiarEstado(pedido.value.id, estado.codigo)
    push.success(`Pedido marcado como ${estado.nombre.toLowerCase()}.`)
  } catch (e) {
    const datos = e.response?.data
    if (datos?.code === 'STOCK_INSUFICIENTE') {
      return confirm.avisar({ header: 'Faltan insumos', message: datos.message })
    }
    confirm.avisarError(e, 'No se pudo cambiar el estado del pedido.')
  }
}

function confirmAnular() {
  confirm.ask({
    header: 'Anular pedido',
    severity: 'danger',
    confirmar: 'Sí, anular',
    cancelar: 'No, mantenerlo',
    message: `¿Seguro que quieres anular el pedido de ${pedido.value.cliente_nombre ?? 'mostrador'} por ${formatCurrency(pedido.value.total)}? El pedido queda en el historial pero marcado como anulado.`,
    accept: async () => {
      try {
        await pedidosStore.anularPedido(pedido.value.id)
        push.success('Pedido anulado.')
      } catch (e) {
        confirm.avisarError(e, 'No se pudo anular el pedido.')
      }
    },
  })
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <p v-if="errorSinDatos" class="text-u-danger-500">No se pudo cargar el pedido.</p>
    <template v-else-if="cargando">
      <Skeleton height="11rem" borderRadius="1.5rem" />
      <Skeleton height="3.5rem" borderRadius="1.5rem" />

      <Card class="rounded-3xl! shadow-lg!" :pt="{ body: { class: 'p-4!' } }">
        <template #content>
          <div class="flex flex-col gap-2">
            <Skeleton width="9rem" height="1.1rem" />

            <div class="bg-tinta/5 flex flex-col gap-3 rounded-2xl px-4 py-3">
              <div v-for="fila in 5" :key="fila" class="flex justify-between gap-3">
                <Skeleton width="40%" height="0.8rem" />
                <Skeleton width="25%" height="0.8rem" />
              </div>
            </div>
          </div>
        </template>
      </Card>
    </template>

    <template v-else-if="pedido">
      <Card class="superficie-oscura bg-u-primary-900! dark:bg-superficie-alta! rounded-3xl! shadow-lg!" :pt="{ body: { class: 'p-4!' } }">
        <template #content>
          <div class="flex flex-col gap-6">
            <div class="flex flex-col items-baseline justify-between gap-2">
              <div class="flex w-full flex-row items-center justify-between gap-2">
                <div class="flex flex-wrap items-center gap-1.5">
                  <Badge :color="colorEstado(pedido.estado_codigo)" variant="dot">{{ pedido.estado_nombre }}</Badge>

                  <Badge v-if="!anulado" :color="pago.color" variant="dot">{{ pago.nombre }}</Badge>
                </div>

                <div v-if="!anulado" class="flex shrink-0 items-center gap-1">
                  <Button class="bg-white/10! hover:bg-white/20! border-none!" rounded type="button" aria-label="Acciones del pedido" @click="menu.toggle($event)">
                    <EllipsisV :size="18" class="text-white" />
                  </Button>
                  <Menu ref="menu" :model="accionesPedido" popup class="w-auto rounded-2xl!">
                    <template #item="{ item, props }">
                      <a v-bind="props.action" class="flex items-center gap-2" :class="item.class">
                        <component :is="item.icono" :size="16" class="shrink-0" />
                        {{ item.label }}
                      </a>
                    </template>
                  </Menu>
                </div>
              </div>
              <span class="mb-2 text-3xl font-bold text-white">{{ formatCurrency(pedido.total) }}</span>

              <div v-if="!anulado" class="mb-2 flex flex-wrap items-center gap-2">
                <span v-if="pago.saldo > 0 && pago.abonado > 0" class="text-xs text-u-primary-300"> {{ formatCurrency(pago.abonado) }} abonados · faltan {{ formatCurrency(pago.saldo) }} </span>
              </div>
            </div>
          </div>

          <div v-if="!anulado" class="flex flex-row flex-wrap items-center gap-2">
            <Button class="bg-white! grow basis-40" rounded type="button" @click="showPagoDialog = true">
              <component :is="pago.saldo > 0 ? MoneyBill : Pencil" :size="16" class="text-u-primary-900" />
              <p class="text-u-primary-900">
                {{ pago.saldo > 0 ? 'Registrar pago' : 'Corregir pago' }}
              </p>
            </Button>

            <Button v-for="estado in estadosDisponibles" :key="estado.id" class="bg-white! grow basis-40" rounded type="button" :disabled="pedidosStore.cambiandoEstado" @click="cambiarEstado(estado)">
              <component :is="iconoEstado(estado.codigo)" :size="16" class="text-u-primary-900" />
              <p class="text-u-primary-900 capitalize">
                {{ estado.nombre }}
              </p>
            </Button>
          </div>
        </template>
      </Card>

      <ClienteCard v-if="cliente" :cliente="cliente" :acciones="false" ver />

      <Card class="rounded-3xl! shadow-lg!" :pt="{ body: { class: 'p-4!' } }">
        <template #content>
          <div class="flex flex-col gap-4">
            <section class="flex flex-col gap-2">
              <h2 class="flex items-center gap-2 text-base font-semibold text-tinta">
                <span v-if="iconoEntrega" class="text-tinta-suave" :title="pedido.tipo_entrega_nombre" :aria-label="pedido.tipo_entrega_nombre">
                  <component :is="iconoEntrega" :size="18" />
                </span>
                Detalle del pedido
              </h2>
              <!-- Panel dentro de una card: la tinta al 5% se oscurece sobre
                   claro y se aclara sobre oscuro, sin fijar un gris. -->
              <div class="bg-tinta/5 rounded-2xl py-3 px-4">
                <dl class="flex flex-col gap-2 text-sm">
                  <div class="flex justify-between gap-3">
                    <dt>Entrega:</dt>
                    <dd class="text-right text-tinta font-semibold">{{ pedido.tipo_entrega_nombre ?? 'Sin definir' }}</dd>
                  </div>
                  <div v-if="pedido.canal_nombre" class="flex justify-between gap-3">
                    <dt>Medio de compra:</dt>
                    <dd class="text-right text-tinta font-semibold">{{ pedido.canal_nombre ?? 'Sin definir' }}</dd>
                  </div>
                  <div v-if="pedido.direccion_entrega" class="flex justify-between gap-0.5">
                    <dt>Dirección:</dt>
                    <dd class="text-tinta font-semibold">{{ pedido.direccion_entrega }}</dd>
                  </div>
                  <div v-if="Number(pedido.costo_entrega) > 0" class="flex justify-between gap-3">
                    <dt>Costo del despacho:</dt>
                    <dd class="text-right text-tinta font-semibold">{{ formatCurrency(pedido.costo_entrega) }}</dd>
                  </div>
                  <div v-if="Number(pedido.descuento) > 0" class="flex justify-between gap-3">
                    <dt>Descuento:</dt>
                    <dd class="text-right text-tinta font-semibold">-{{ formatCurrency(pedido.descuento) }}</dd>
                  </div>
                  <div class="flex justify-between gap-3">
                    <dt>Medio de pago:</dt>
                    <dd class="text-right text-tinta font-semibold">{{ pedido.medio_pago_nombre ?? 'Sin definir' }}</dd>
                  </div>
                  <div v-if="pedido.fecha_entrega" class="flex justify-between gap-3">
                    <dt>Fecha de entrega:</dt>
                    <dd class="text-right text-tinta font-semibold">{{ formatDate(pedido.fecha_entrega) }}</dd>
                  </div>
                  <div v-if="pedido.notas" class="flex flex-col gap-1">
                    <dt>Nota:</dt>
                    <dd class="text-tinta font-semibold">{{ pedido.notas }}</dd>
                  </div>
                </dl>
              </div>
            </section>
          </div>
        </template>
      </Card>

      <div class="flex flex-col gap-2 px-3">
        <p class="flex items-center gap-2 text-base font-semibold text-tinta">
          <ShoppingBag class="text-tinta-suave" :size="18" />
          Orden
        </p>
        <RecetaCard v-for="linea in pedido.detalles" :key="linea.id" :receta="recetaDeLinea(linea)" :detalle="`${formatNumber(linea.cantidad)} × ${formatCurrency(linea.precio_unitario)}`">
          <template #trailing="{ conFoto }">
            <span class="text-sm font-semibold" :class="conFoto ? 'text-white [text-shadow:0_1px_3px_rgb(0_0_0/0.7)]' : 'text-tinta'">
              {{ formatCurrency(linea.total_linea) }}
            </span>
          </template>
        </RecetaCard>
      </div>

      <!-- Zona de peligro: al final y separada del resto. Anular no es una
           acción del día a día, y tenerla lejos de "Registrar pago" o
           "Entregado" evita el toque equivocado con el apuro. -->
      <!-- <div v-if="!anulado" class="mt-2 flex flex-col items-center gap-1 border-t border-borde pt-4">
        <Button severity="danger" variant="text" rounded type="button" :loading="pedidosStore.anulando" @click="confirmAnular">
          <Times :size="16" />
          Anular pedido
        </Button>
        <p class="text-xs text-tinta-tenue">Queda en el historial, marcado como anulado.</p>
      </div> -->

      <RegistrarPagoDialog v-model:visible="showPagoDialog" :pedido="pedido" />
      <NewPedidoDialog v-model:visible="showEditDialog" :pedido="pedido" />
    </template>
  </div>
</template>
