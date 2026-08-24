<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { push } from 'notivue'
import { Times, Plus } from '@primeicons/vue'
import { Form } from '@primevue/forms'
import { zodResolver } from '@primevue/forms/resolvers/zod'

import { useComprasStore } from '@/stores/compras'
import { useProveedoresStore } from '@/stores/proveedores'
import { useProductsStore } from '@/stores/products'
import { formatCurrency } from '@/utils/general'
import { CompraZod } from '@/forms/compras.forms'
import { useAppConfirm } from '@/composables/useConfirmDialog'

const visible = defineModel('visible', { type: Boolean, default: false })
const props = defineProps({
  compra: {
    type: Object,
    default: null,
  },
})

const comprasStore = useComprasStore()
const proveedoresStore = useProveedoresStore()
const productsStore = useProductsStore()
const confirm = useAppConfirm()

onMounted(() => {
  proveedoresStore.fetchProveedores()
  productsStore.fetchProducts()
})

const editando = computed(() => Boolean(props.compra))

const resolver = zodResolver(CompraZod.base())
const initialValues = computed(() => ({
  proveedor: props.compra?.proveedor_id ?? null,
  fecha_compra: props.compra?.fecha_compra ? new Date(props.compra.fecha_compra) : null,
  notas: props.compra?.notas ?? '',
}))

function emptyLinea() {
  return { producto_id: null, cantidad: 1, costo_unitario: 0 }
}

const lineas = ref([emptyLinea()])
const lineasError = ref(null)

watch(visible, (isVisible) => {
  if (!isVisible) return

  lineas.value = props.compra?.detalles?.length
    ? props.compra.detalles.map((detalle) => ({
        producto_id: detalle.producto_id,
        cantidad: Number(detalle.cantidad),
        costo_unitario: Number(detalle.costo_unitario),
      }))
    : [emptyLinea()]
  lineasError.value = null
})

function addLinea() {
  lineas.value.push(emptyLinea())
}

function removeLinea(index) {
  lineas.value.splice(index, 1)
}

function subtotalLinea(linea) {
  return (Number(linea.cantidad) || 0) * (Number(linea.costo_unitario) || 0)
}

const total = computed(() => lineas.value.reduce((acc, linea) => acc + subtotalLinea(linea), 0))

function close() {
  visible.value = false
}

async function onSubmit({ valid, values, reset }) {
  const validLineas = lineas.value.filter((l) => l.producto_id && Number(l.cantidad) > 0)
  lineasError.value = validLineas.length ? null : 'Agrega al menos un insumo a la compra'

  if (!valid || !validLineas.length) return


  const payload = {
    fecha_compra: values.fecha_compra ?? null,
    notas: values.notas || null,
    detalles: validLineas.map((linea) => ({
      producto_id: linea.producto_id,
      cantidad: Number(linea.cantidad),
      costo_unitario: Number(linea.costo_unitario) || 0,
    })),
  }

  // Igual que las marcas en insumos: si no está en el catálogo, viaja el nombre
  // y el backend lo crea junto con la compra.
  const existente = proveedoresStore.proveedores.some((p) => String(p.id) === String(values.proveedor))
  if (existente) payload.proveedor_id = values.proveedor
  else payload.proveedor_nombre = String(values.proveedor).trim()

  try {
    if (editando.value) {
      await comprasStore.updateCompra(props.compra.id, payload)
      push.success('Compra corregida. El stock quedó al día.')
    } else {
      await comprasStore.createCompra(payload)
      push.success('Compra registrada. El stock quedó actualizado.')
    }
    // El stock de los insumos cambió, así que la lista vieja quedó mintiendo.
    await Promise.all([productsStore.fetchProducts(), proveedoresStore.fetchProveedores()])
    reset()
    close()
  } catch (e) {
    confirm.avisarError(e, 'No se pudo guardar la compra.')
  }
}
</script>

<template>
  <Dialog v-model:visible="visible" modal :header="editando ? 'Corregir compra' : 'Registrar compra'" class="w-[95vw] max-w-lg" @hide="close">
    <Form :resolver="resolver" v-slot="$form" :initialValues="initialValues" class="flex flex-col gap-3" @submit="onSubmit">
      <div class="flex flex-col gap-1">
        <label class="text-sm font-medium" for="proveedor">¿Dónde compraste?</label>
        <Select
          id="proveedor"
          name="proveedor"
          :options="proveedoresStore.proveedores"
          optionLabel="nombre"
          optionValue="id"
          editable
          placeholder="Elegir o escribir uno nuevo"
          :loading="proveedoresStore.loading"
          :invalid="$form.proveedor?.invalid"
          fluid
        />
        <Transition>
          <Message v-if="$form.proveedor?.invalid" severity="error" variant="simple" size="small">
            {{ $form.proveedor.error?.message }}
          </Message>
        </Transition>
      </div>

      <div class="flex flex-col gap-1">
        <label class="text-sm font-medium" for="fecha_compra">Fecha</label>
        <DatePicker id="fecha_compra" name="fecha_compra" placeholder="Hoy" dateFormat="dd/mm/yy" showIcon fluid />
      </div>

      <div class="flex flex-col gap-2">
        <label class="text-sm font-semibold text-tinta">Insumos comprados</label>
        <p class="text-xs text-tinta-suave">La cantidad va en envases y el precio es el de un envase, no el del total de la línea.</p>

        <div v-for="(linea, index) in lineas" :key="index" class="flex flex-col gap-1">
          <div class="grid grid-cols-[1fr_4.5rem_auto] items-center gap-2 sm:grid-cols-[1fr_5rem_auto]">
            <Select v-model="linea.producto_id" :options="productsStore.products" optionLabel="nombre" optionValue="id" placeholder="Elige un insumo" :loading="productsStore.loading" filter fluid />
            <InputNumber v-model="linea.cantidad" placeholder="Cant." :min="0" fluid />
            <Button v-if="lineas.length > 1" severity="danger" variant="text" rounded type="button" :aria-label="`Quitar insumo ${index + 1}`" @click="removeLinea(index)">
              <Times :size="16" />
            </Button>
          </div>

          <div class="grid grid-cols-[1fr_auto] items-center gap-2">
            <InputNumber v-model="linea.costo_unitario" mode="currency" currency="CLP" locale="es-CL" :min="0" placeholder="Precio por envase" :aria-label="`Precio del insumo ${index + 1}`" fluid />
            <span class="text-right text-xs text-tinta-suave">{{ formatCurrency(subtotalLinea(linea)) }}</span>
          </div>
        </div>

        <button
          type="button"
          class="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-borde bg-tinta/5 text-sm font-medium text-tinta transition-colors hover:bg-tinta/10"
          @click="addLinea"
        >
          <Plus :size="16" />
          Agregar insumo
        </button>

        <Transition>
          <Message v-if="lineasError" severity="error" variant="simple" size="small">
            {{ lineasError }}
          </Message>
        </Transition>
      </div>

      <div class="flex flex-col gap-1">
        <label class="text-sm font-medium" for="notas">Notas</label>
        <Textarea id="notas" name="notas" placeholder="Ej: la mantequilla estaba en oferta" rows="2" fluid />
      </div>

      <div class="flex justify-between rounded-2xl bg-tinta/5 p-3 text-lg font-semibold text-tinta">
        <span>Total</span>
        <span>{{ formatCurrency(total) }}</span>
      </div>


      <div class="flex justify-end gap-2">
        <Button label="Cancelar" severity="secondary" outlined rounded type="button" @click="close" />
        <Button :label="editando ? 'Guardar cambios' : 'Registrar compra'" rounded type="submit" :loading="editando ? comprasStore.updating : comprasStore.creating" />
      </div>
    </Form>
  </Dialog>
</template>
