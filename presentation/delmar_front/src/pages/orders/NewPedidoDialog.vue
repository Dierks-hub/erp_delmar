<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { push } from 'notivue'
import { Times, Plus, Box } from '@primeicons/vue'
import { Form } from '@primevue/forms'
import { zodResolver } from '@primevue/forms/resolvers/zod'

import { usePedidosStore } from '@/stores/pedidos'
import { useParametrosStore } from '@/stores/parametros'
import { useClientesStore } from '@/stores/clientes'
import { useRecetasStore } from '@/stores/recetas'
import { formatCurrency } from '@/utils/general'
import { PedidoZod } from '@/forms/pedidos.forms'
import { useAppConfirm } from '@/composables/useConfirmDialog'

const visible = defineModel('visible', { type: Boolean, default: false })
const props = defineProps({
  pedido: {
    type: Object,
    default: null,
  },
})

const router = useRouter()
const pedidosStore = usePedidosStore()
const parametrosStore = useParametrosStore()
const clientesStore = useClientesStore()
const recetasStore = useRecetasStore()
const { avisar, avisarError } = useAppConfirm()

onMounted(() => {
  clientesStore.fetchClientes()
  recetasStore.fetchRecetas()
  parametrosStore.fetchTipo('CANAL_VENTA')
  parametrosStore.fetchTipo('MEDIO_PAGO')
  parametrosStore.fetchTipo('TIPO_ENTREGA')
})

const canales = computed(() => parametrosStore.get('CANAL_VENTA'))
const mediosPago = computed(() => parametrosStore.get('MEDIO_PAGO'))
const tiposEntrega = computed(() => parametrosStore.get('TIPO_ENTREGA'))

const editando = computed(() => Boolean(props.pedido))

const resolver = zodResolver(PedidoZod.base())
const initialValues = computed(() => ({
  cliente_id: props.pedido?.cliente_id ?? null,
  canal_id: props.pedido?.canal_id ?? null,
  medio_pago_id: props.pedido?.medio_pago_id ?? null,
  fecha_entrega: props.pedido?.fecha_entrega ? new Date(props.pedido.fecha_entrega) : null,
  notas: props.pedido?.notas ?? '',
}))

function emptyLinea() {
  return { receta_id: null, cantidad: 1 }
}

const lineas = ref([emptyLinea()])
const lineasError = ref(null)

const tipoEntregaId = ref(null)
const costoEntrega = ref(0)
const direccionEntrega = ref('')
const direccionError = ref(null)
const aplicaDescuento = ref(false)
const descuento = ref(0)

watch(visible, (isVisible) => {
  if (!isVisible) return

  const pedido = props.pedido
  lineas.value = pedido?.detalles?.length ? pedido.detalles.map((detalle) => ({ receta_id: detalle.receta_id, cantidad: Number(detalle.cantidad) })) : [emptyLinea()]
  tipoEntregaId.value = pedido?.tipo_entrega_id ?? null
  costoEntrega.value = Number(pedido?.costo_entrega) || 0
  direccionEntrega.value = pedido?.direccion_entrega ?? ''
  aplicaDescuento.value = Number(pedido?.descuento) > 0
  descuento.value = Number(pedido?.descuento) || 0
  direccionError.value = null
  lineasError.value = null
})

// El costo sólo aplica al despacho; con retiro no hay nada que cobrar.
const esDespacho = computed(() => tiposEntrega.value.find((t) => t.id === tipoEntregaId.value)?.codigo === 'DESPACHO')

const descuentoAplicado = computed(() => (aplicaDescuento.value ? Number(descuento.value) || 0 : 0))
const costoEntregaAplicado = computed(() => (esDespacho.value ? Number(costoEntrega.value) || 0 : 0))
const direccionAplicada = computed(() => (esDespacho.value ? direccionEntrega.value.trim() : ''))

function direccionDe(clienteId) {
  if (!clienteId) return ''
  const cliente = clientesStore.clientes.find((c) => String(c.id) === String(clienteId))
  return cliente?.direccion?.trim() ?? ''
}

function usarDireccionDelCliente(clienteId) {
  direccionEntrega.value = direccionDe(clienteId)
  direccionError.value = null
}

function addLinea() {
  lineas.value.push(emptyLinea())
}

function removeLinea(index) {
  lineas.value.splice(index, 1)
}

function precioDe(recetaId) {
  const receta = recetasStore.recetas.find((r) => String(r.id) === String(recetaId))
  return receta ? Number(receta.precio_venta) : 0
}

function subtotalLinea(linea) {
  if (!linea.receta_id || !linea.cantidad) return 0
  return precioDe(linea.receta_id) * Number(linea.cantidad)
}

const subtotal = computed(() => lineas.value.reduce((acc, l) => acc + subtotalLinea(l), 0))
const total = computed(() => Math.max(subtotal.value + costoEntregaAplicado.value - descuentoAplicado.value, 0))

function close() {
  visible.value = false
}

function irACrearReceta() {
  close()
  router.push({ name: 'recetas', query: { nuevo: '1' } })
}

function avisarStock(pedido) {
  if (!pedido?.aviso_stock) return
  avisar({ header: 'Revisa el stock', message: pedido.aviso_stock })
}

async function onSubmit({ valid, values, reset }) {
  const validLineas = lineas.value.filter((l) => l.receta_id && Number(l.cantidad) > 0)
  lineasError.value = validLineas.length ? null : 'Agrega al menos una receta al pedido'
  direccionError.value = esDespacho.value && !direccionAplicada.value ? 'Indica a dónde se despacha el pedido' : null

  if (!valid || !validLineas.length || direccionError.value) return

  const payload = {
    cliente_id: values.cliente_id ?? null,
    canal_id: values.canal_id ?? null,
    medio_pago_id: values.medio_pago_id ?? null,
    fecha_entrega: values.fecha_entrega ?? null,
    tipo_entrega_id: tipoEntregaId.value,
    costo_entrega: costoEntregaAplicado.value,
    direccion_entrega: direccionAplicada.value || null,
    descuento: descuentoAplicado.value,
    notas: values.notas || null,
    detalles: validLineas.map((l) => ({
      receta_id: l.receta_id,
      cantidad: Number(l.cantidad),
    })),
  }

  try {
    if (editando.value) {
      const pedido = await pedidosStore.updatePedido(props.pedido.id, payload)
      push.success('Pedido actualizado correctamente.')
      avisarStock(pedido)
    } else {
      const pedido = await pedidosStore.createPedido(payload)
      push.success('Pedido registrado correctamente.')
      avisarStock(pedido)
    }
    reset()
    close()
  } catch (e) {
    avisarError(e, 'No se pudo guardar el pedido.')
  }
}
</script>

<template>
  <Dialog v-model:visible="visible" modal :header="editando ? 'Editar pedido' : 'Nuevo pedido'" class="w-[95vw] max-w-lg" @hide="close">
    <Form :resolver="resolver" v-slot="$form" :initialValues="initialValues" class="flex flex-col gap-3" @submit="onSubmit">
      <div class="flex flex-col gap-1">
        <label class="text-sm font-medium" for="cliente_id">Cliente</label>
        <Select
          id="cliente_id"
          name="cliente_id"
          :options="clientesStore.clientes"
          optionLabel="nombre"
          optionValue="id"
          placeholder="Dejar vacío si es venta de mostrador"
          :loading="clientesStore.loading"
          filter
          showClear
          :invalid="$form.cliente_id?.invalid"
          fluid
        />
        <Transition>
          <Message v-if="$form.cliente_id?.invalid" severity="error" variant="simple" size="small">
            {{ $form.cliente_id.error?.message }}
          </Message>
        </Transition>
      </div>

      <div class="flex flex-col gap-1">
        <label class="text-sm font-medium">Entrega</label>
        <SelectButton v-model="tipoEntregaId" :options="tiposEntrega" optionLabel="nombre" optionValue="id" :allowEmpty="false" fluid class="rounded-3xl!" />
      </div>

      <div v-if="esDespacho" class="flex flex-col gap-3">
        <div class="flex flex-col gap-1">
          <label class="text-sm font-medium" for="direccion_entrega">Dirección de entrega</label>
          <Textarea id="direccion_entrega" v-model="direccionEntrega" placeholder="Calle, número, depto y comuna" rows="2" :invalid="!!direccionError" fluid @update:modelValue="direccionError = null" />
          <Button v-if="direccionDe($form.cliente_id?.value)" label="Usar la dirección del cliente" text size="small" type="button" class="w-fit" @click="usarDireccionDelCliente($form.cliente_id?.value)" />
          <Transition>
            <Message v-if="direccionError" severity="error" variant="simple" size="small">
              {{ direccionError }}
            </Message>
          </Transition>
        </div>

        <div class="flex flex-col gap-1">
          <label class="text-sm font-medium" for="costo_entrega">Costo del despacho</label>
          <InputNumber id="costo_entrega" v-model="costoEntrega" mode="currency" currency="CLP" locale="es-CL" :min="0" fluid />
        </div>
      </div>

      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div class="flex flex-col gap-1">
          <label class="text-sm font-medium" for="canal_id">Canal de venta</label>
          <Select id="canal_id" name="canal_id" :options="canales" optionLabel="nombre" optionValue="id" placeholder="Ej: WhatsApp" showClear fluid />
        </div>
        <div class="flex flex-col gap-1">
          <label class="text-sm font-medium" for="medio_pago_id">Medio de pago</label>
          <Select id="medio_pago_id" name="medio_pago_id" :options="mediosPago" optionLabel="nombre" optionValue="id" placeholder="Ej: Efectivo" showClear fluid />
        </div>
      </div>

      <div class="flex flex-col gap-1">
        <label class="text-sm font-medium" for="fecha_entrega">Fecha de entrega</label>
        <DatePicker id="fecha_entrega" name="fecha_entrega" placeholder="Para encargos" dateFormat="dd/mm/yy" showIcon fluid />
      </div>

      <div class="flex flex-col gap-2">
        <div class="flex items-center gap-2">
          <ToggleSwitch v-model="aplicaDescuento" inputId="aplica_descuento" />
          <label class="text-sm font-medium" for="aplica_descuento">Aplicar descuento</label>
        </div>
        <InputNumber v-if="aplicaDescuento" v-model="descuento" mode="currency" currency="CLP" locale="es-CL" :min="0" :aria-label="'Descuento'" fluid />
      </div>

      <div class="flex flex-col gap-1">
        <label class="text-sm font-medium" for="notas">Notas</label>
        <Textarea id="notas" name="notas" placeholder="Ej: sin nueces, entregar en la tarde" rows="2" fluid />
      </div>

      <div class="flex flex-col gap-2">
        <label class="text-sm font-semibold text-tinta">Recetas del pedido</label>

        <div v-if="!recetasStore.loading && !recetasStore.recetas.length" class="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-borde p-6">
          <Box class="text-tinta-tenue" :size="32" />
          <p class="text-sm text-tinta-suave">Todavía no hay recetas para vender</p>
          <Button label="Crear una receta" text size="small" type="button" @click="irACrearReceta" />
        </div>

        <div v-for="(linea, index) in lineas" :key="index" class="flex flex-col gap-1">
          <div class="grid grid-cols-[1fr_5rem_auto] items-center gap-2 sm:grid-cols-[1fr_6rem_auto]">
            <Select v-model="linea.receta_id" :options="recetasStore.recetas" optionLabel="nombre" optionValue="id" placeholder="Elige una receta" :loading="recetasStore.loading" filter fluid />
            <InputNumber v-model="linea.cantidad" placeholder="Cant." :min="1" fluid />
            <Button v-if="lineas.length > 1" severity="danger" variant="text" rounded type="button" :aria-label="`Quitar receta ${index + 1}`" @click="removeLinea(index)">
              <Times :size="16" />
            </Button>
          </div>
          <p v-if="linea.receta_id" class="text-right text-xs text-tinta-suave">
            {{ formatCurrency(precioDe(linea.receta_id)) }} c/u ·
            <span class="font-semibold text-tinta">
              {{ formatCurrency(subtotalLinea(linea)) }}
            </span>
          </p>
        </div>

        <button type="button" class="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-borde bg-tinta/5 text-sm font-medium text-tinta transition-colors hover:bg-tinta/10" @click="addLinea">
          <Plus :size="16" />
          Agregar receta
        </button>

        <Transition>
          <Message v-if="lineasError" severity="error" variant="simple" size="small">
            {{ lineasError }}
          </Message>
        </Transition>
      </div>

      <div class="flex flex-col gap-1 rounded-2xl bg-tinta/5 p-3">
        <div class="flex justify-between text-sm text-tinta-suave">
          <span>Subtotal</span>
          <span>{{ formatCurrency(subtotal) }}</span>
        </div>
        <div v-if="costoEntregaAplicado > 0" class="flex justify-between text-sm text-tinta-suave">
          <span>Despacho</span>
          <span>{{ formatCurrency(costoEntregaAplicado) }}</span>
        </div>
        <div v-if="descuentoAplicado > 0" class="flex justify-between text-sm text-tinta-suave">
          <span>Descuento</span>
          <span>-{{ formatCurrency(descuentoAplicado) }}</span>
        </div>
        <div class="flex justify-between text-lg font-semibold text-tinta">
          <span>Total</span>
          <span>{{ formatCurrency(total) }}</span>
        </div>
      </div>

      <div class="flex justify-end gap-2">
        <Button label="Cancelar" severity="secondary" outlined rounded type="button" @click="close" />
        <Button :label="editando ? 'Guardar cambios' : 'Registrar pedido'" rounded type="submit" :loading="editando ? pedidosStore.updating : pedidosStore.creating" />
      </div>
    </Form>
  </Dialog>
</template>
