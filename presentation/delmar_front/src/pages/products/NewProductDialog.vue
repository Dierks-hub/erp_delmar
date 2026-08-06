<script setup>
import { computed, onMounted, ref } from 'vue'
import { push } from 'notivue'
import { Form } from '@primevue/forms'
import { zodResolver } from '@primevue/forms/resolvers/zod'
import { useProductsStore } from '@/stores/products'
import { useCajasStore } from '@/stores/cajas'
import { useMarcasStore } from '@/stores/marcas'
import { useUnidadesStore } from '@/stores/unidades'
import { ProductoZod } from '@/forms/productos.forms'

const visible = defineModel('visible', { type: Boolean, default: false })
const props = defineProps({
  product: {
    type: Object,
    default: null,
  },
  // Precarga la caja al crear, para abrir el diálogo desde el detalle de una.
  cajaId: {
    type: [String, Number],
    default: null,
  },
})

const productsStore = useProductsStore()
const cajasStore = useCajasStore()
const marcasStore = useMarcasStore()
const unidadesStore = useUnidadesStore()

onMounted(() => {
  cajasStore.fetchCajas()
  marcasStore.fetchMarcas()
  unidadesStore.fetchUnidades()
})

const isEditing = computed(() => Boolean(props.product))

const resolver = zodResolver(ProductoZod.base())
const initialValues = computed(() => {
  if (!props.product) {
    return {
      nombre: '',
      caja_id: props.cajaId,
      marca: null,
      unidad_medida: null,
      contenido_neto: 1,
      stock_actual: 0,
      stock_minimo: 0,
    }
  }

  return {
    nombre: props.product.nombre,
    caja_id: props.product.caja_id,
    marca: props.product.marca_id,
    unidad_medida: props.product.unidad_medida_id,
    contenido_neto: Number(props.product.contenido_neto),
    stock_actual: Number(props.product.stock_actual),
    stock_minimo: Number(props.product.stock_minimo),
  }
})
const submitError = ref(null)

function close() {
  visible.value = false
  submitError.value = null
}

async function onSubmit({ valid, values, reset }) {
  if (!valid) return

  submitError.value = null

  const payload = {
    nombre: values.nombre,
    caja_id: values.caja_id,
    contenido_neto: values.contenido_neto,
    stock_actual: values.stock_actual,
    stock_minimo: values.stock_minimo,
  }

  const isExistingMarca = marcasStore.marcas.some((m) => String(m.id) === String(values.marca))
  if (isExistingMarca) {
    payload.marca_id = values.marca
  } else if (typeof values.marca === 'string' && values.marca.trim()) {
    payload.marca_nombre = values.marca.trim()
  }

  const isExistingUnidad = unidadesStore.unidades.some((u) => String(u.id) === String(values.unidad_medida))
  if (isExistingUnidad) {
    payload.unidad_medida_id = values.unidad_medida
  } else if (typeof values.unidad_medida === 'string' && values.unidad_medida.trim()) {
    payload.unidad_medida_nombre = values.unidad_medida.trim()
  }

  try {
    if (isEditing.value) {
      await productsStore.updateProduct(props.product.id, payload)
      push.success('Insumo actualizado correctamente.')
    } else {
      await productsStore.createProduct(payload)
      push.success('Insumo guardado correctamente.')
    }

    // El back crea la marca o la unidad sobre la marcha cuando se manda por
    // nombre. Sin refrescar, el Select se queda sin esa opción y al reabrir el
    // diálogo muestra el id pelado en vez del nombre.
    if (payload.marca_nombre) await marcasStore.fetchMarcas()
    if (payload.unidad_medida_nombre) await unidadesStore.fetchUnidades()

    reset()
    close()
  } catch (e) {
    const message = e.response?.data?.message ?? 'No se pudo guardar el insumo.'
    submitError.value = message
    push.error(message)
  }
}
</script>

<template>
  <Dialog v-model:visible="visible" modal :header="isEditing ? 'Editar insumo' : 'Nuevo insumo'" class="w-[95vw] max-w-md" @hide="close">
    <Form :resolver="resolver" v-slot="$form" :initialValues="initialValues" class="flex flex-col gap-3" @submit="onSubmit">
      <div class="flex flex-col gap-1">
        <label class="text-sm font-medium" for="nombre">Nombre</label>
        <InputText id="nombre" name="nombre" placeholder="Ej: Mantequilla Colun 250 g" :invalid="$form.nombre?.invalid" fluid />
        <Transition>
          <Message v-if="$form.nombre?.invalid" severity="error" variant="simple" size="small">
            {{ $form.nombre.error?.message }}
          </Message>
        </Transition>
      </div>

      <div class="flex flex-col gap-1">
        <label class="text-sm font-medium" for="caja_id">Caja</label>
        <Select id="caja_id" name="caja_id" :options="cajasStore.cajas" optionLabel="nombre" optionValue="id" placeholder="Seleccionar caja" :loading="cajasStore.loading" :invalid="$form.caja_id?.invalid" fluid />
        <Transition>
          <Message v-if="$form.caja_id?.invalid" severity="error" variant="simple" size="small">
            {{ $form.caja_id.error?.message }}
          </Message>
        </Transition>
      </div>

      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div class="flex flex-col gap-1">
          <label class="text-sm font-medium" for="marca">Marca</label>
          <Select id="marca" name="marca" :options="marcasStore.marcas" optionLabel="nombre" optionValue="id" editable placeholder="Elegir o escribir una marca nueva" :loading="marcasStore.loading" :invalid="$form.marca?.invalid" fluid />
          <Transition>
            <Message v-if="$form.marca?.invalid" severity="error" variant="simple" size="small">
              {{ $form.marca.error?.message }}
            </Message>
          </Transition>
        </div>

        <div class="flex flex-col gap-1">
          <label class="text-sm font-medium" for="unidad_medida">Unidad de medida</label>
          <Select
            id="unidad_medida"
            name="unidad_medida"
            :options="unidadesStore.unidades"
            optionLabel="nombre"
            optionValue="id"
            editable
            placeholder="Elegir o escribir una unidad nueva"
            :loading="unidadesStore.loading"
            :invalid="$form.unidad_medida?.invalid"
            fluid
          />
          <Transition>
            <Message v-if="$form.unidad_medida?.invalid" severity="error" variant="simple" size="small">
              {{ $form.unidad_medida.error?.message }}
            </Message>
          </Transition>
        </div>
      </div>

      <div class="flex flex-col gap-1">
        <label class="text-sm font-medium" for="contenido_neto">Contenido neto</label>
        <InputNumber id="contenido_neto" name="contenido_neto" :min="0.001" :invalid="$form.contenido_neto?.invalid" fluid />
        <Transition>
          <Message v-if="$form.contenido_neto?.invalid" severity="error" variant="simple" size="small">
            {{ $form.contenido_neto.error?.message }}
          </Message>
        </Transition>
      </div>

      <div class="grid grid-cols-2 gap-3">
        <div class="flex flex-col gap-1">
          <label class="text-sm font-medium" for="stock_actual">Stock actual</label>
          <InputNumber id="stock_actual" name="stock_actual" :min="0" fluid />
        </div>
        <div class="flex flex-col gap-1">
          <label class="text-sm font-medium" for="stock_minimo">Stock mínimo</label>
          <InputNumber id="stock_minimo" name="stock_minimo" :min="0" fluid />
        </div>
      </div>

      <p v-if="submitError" class="text-sm text-red-600">{{ submitError }}</p>

      <div class="flex justify-end gap-2">
        <Button label="Cancelar" severity="secondary" outlined type="button" rounded @click="close" />
        <Button label="Guardar" type="submit" rounded :loading="isEditing ? productsStore.updating : productsStore.creating" />
      </div>
    </Form>
  </Dialog>
</template>
