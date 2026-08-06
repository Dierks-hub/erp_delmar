<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { push } from 'notivue'
import { Times, Box } from '@primeicons/vue'
import { Form } from '@primevue/forms'
import { zodResolver } from '@primevue/forms/resolvers/zod'

import { usePedidosStore } from '@/stores/pedidos'
import { useParametrosStore } from '@/stores/parametros'
import { useClientesStore } from '@/stores/clientes'
import { useRecetasStore } from '@/stores/recetas'
import { PedidoZod } from '@/forms/pedidos.forms'

const visible = defineModel('visible', { type: Boolean, default: false })

const router = useRouter()
const pedidosStore = usePedidosStore()
const parametrosStore = useParametrosStore()
const clientesStore = useClientesStore()
const recetasStore = useRecetasStore()

onMounted(() => {
  clientesStore.fetchClientes()
  recetasStore.fetchRecetas()
  parametrosStore.fetchTipo('CANAL_VENTA')
  parametrosStore.fetchTipo('MEDIO_PAGO')
})

const canales = computed(() => parametrosStore.get('CANAL_VENTA'))
const mediosPago = computed(() => parametrosStore.get('MEDIO_PAGO'))

const resolver = zodResolver(PedidoZod.base())
const initialValues = {
  cliente_id: null,
  canal_id: null,
  medio_pago_id: null,
  fecha_entrega: null,
  descuento: 0,
  notas: '',
}

function emptyLinea() {
  return { receta_id: null, cantidad: 1 }
}

// Las líneas van fuera del Form (como los ingredientes de receta): el resolver
// valida sólo los campos planos y acá manejamos la lista a mano.
const lineas = ref([emptyLinea()])
const lineasError = ref(null)
const submitError = ref(null)
const descuento = ref(0)

// Cada apertura arranca en limpio: el Form se reinicia solo con initialValues,
// pero las líneas y el descuento viven fuera de él.
watch(visible, (isVisible) => {
  if (!isVisible) return
  lineas.value = [emptyLinea()]
  descuento.value = 0
  lineasError.value = null
  submitError.value = null
})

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

// Sólo para mostrar el total mientras se arma el pedido. El total que vale es
// el que calcula el backend con los precios congelados al momento de vender.
const subtotal = computed(() => lineas.value.reduce((acc, l) => acc + subtotalLinea(l), 0))
const total = computed(() => Math.max(subtotal.value - Number(descuento.value || 0), 0))

function formatCurrency(value) {
  return new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' }).format(Number(value) || 0)
}

function close() {
  visible.value = false
}

function irACrearReceta() {
  close()
  router.push({ name: 'recetas', query: { nuevo: '1' } })
}

async function onSubmit({ valid, values, reset }) {
  const validLineas = lineas.value.filter((l) => l.receta_id && Number(l.cantidad) > 0)
  lineasError.value = validLineas.length ? null : 'Agrega al menos una receta al pedido'

  if (!valid || !validLineas.length) return

  submitError.value = null

  const payload = {
    cliente_id: values.cliente_id ?? null,
    canal_id: values.canal_id ?? null,
    medio_pago_id: values.medio_pago_id ?? null,
    fecha_entrega: values.fecha_entrega ?? null,
    descuento: Number(values.descuento) || 0,
    notas: values.notas || null,
    detalles: validLineas.map((l) => ({
      receta_id: l.receta_id,
      cantidad: Number(l.cantidad),
    })),
  }

  try {
    await pedidosStore.createPedido(payload)
    push.success('Pedido registrado correctamente.')
    reset()
    close()
  } catch (e) {
    const message = e.response?.data?.message ?? 'No se pudo registrar el pedido.'
    submitError.value = message
    push.error(message)
  }
}
</script>

<template>
  <Dialog v-model:visible="visible" modal header="Nuevo pedido" class="w-[95vw] max-w-lg" @hide="close">
    <Form :resolver="resolver" v-slot="$form" :initialValues="initialValues" class="flex flex-col gap-3" @submit="onSubmit">
      <div class="flex flex-col gap-2">
        <div class="flex items-center justify-between">
          <label class="text-sm font-semibold text-u-primary-900">Recetas del pedido</label>
          <Button label="Agregar" text size="small" type="button" @click="addLinea" />
        </div>

        <div v-if="!recetasStore.loading && !recetasStore.recetas.length" class="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-gray-300 p-6">
          <Box class="text-gray-400" :size="32" />
          <p class="text-sm text-gray-500">Todavía no hay recetas para vender</p>
          <Button label="Crear una receta" text size="small" type="button" @click="irACrearReceta" />
        </div>

        <div v-for="(linea, index) in lineas" :key="index" class="flex flex-col gap-1">
          <div class="grid grid-cols-[1fr_5rem_auto] items-center gap-2 sm:grid-cols-[1fr_6rem_auto]">
            <Select v-model="linea.receta_id" :options="recetasStore.recetas" optionLabel="nombre" optionValue="id" placeholder="Elige una receta" :loading="recetasStore.loading" filter fluid />
            <InputNumber v-model="linea.cantidad" placeholder="Cant." :min="1" fluid />
            <Button severity="danger" variant="text" type="button" aria-label="Quitar receta" @click="removeLinea(index)">
              <Times :size="16" />
            </Button>
          </div>
          <p v-if="linea.receta_id" class="text-right text-xs text-gray-500">
            {{ formatCurrency(precioDe(linea.receta_id)) }} c/u ·
            <span class="font-semibold text-gray-700">
              {{ formatCurrency(subtotalLinea(linea)) }}
            </span>
          </p>
        </div>

        <Transition>
          <Message v-if="lineasError" severity="error" variant="simple" size="small">
            {{ lineasError }}
          </Message>
        </Transition>
      </div>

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

      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div class="flex flex-col gap-1">
          <label class="text-sm font-medium" for="fecha_entrega">Fecha de entrega</label>
          <DatePicker id="fecha_entrega" name="fecha_entrega" placeholder="Para encargos" dateFormat="dd/mm/yy" showIcon fluid />
        </div>
        <div class="flex flex-col gap-1">
          <label class="text-sm font-medium" for="descuento">Descuento</label>
          <InputNumber id="descuento" name="descuento" v-model="descuento" mode="currency" currency="CLP" locale="es-CL" :min="0" :invalid="$form.descuento?.invalid" fluid />
          <Transition>
            <Message v-if="$form.descuento?.invalid" severity="error" variant="simple" size="small">
              {{ $form.descuento.error?.message }}
            </Message>
          </Transition>
        </div>
      </div>

      <div class="flex flex-col gap-1">
        <label class="text-sm font-medium" for="notas">Notas</label>
        <Textarea id="notas" name="notas" placeholder="Ej: sin nueces, entregar en la tarde" rows="2" fluid />
      </div>

      <div class="flex flex-col gap-1 rounded-2xl bg-gray-50 p-3">
        <div class="flex justify-between text-sm text-gray-500">
          <span>Subtotal</span>
          <span>{{ formatCurrency(subtotal) }}</span>
        </div>
        <div v-if="descuento > 0" class="flex justify-between text-sm text-gray-500">
          <span>Descuento</span>
          <span>-{{ formatCurrency(descuento) }}</span>
        </div>
        <div class="flex justify-between text-lg font-semibold text-u-primary-900">
          <span>Total</span>
          <span>{{ formatCurrency(total) }}</span>
        </div>
      </div>

      <p v-if="submitError" class="text-sm text-red-600">{{ submitError }}</p>

      <div class="flex justify-end gap-2">
        <Button label="Cancelar" severity="secondary" text type="button" @click="close" />
        <Button label="Registrar pedido" type="submit" :loading="pedidosStore.creating" />
      </div>
    </Form>
  </Dialog>
</template>
