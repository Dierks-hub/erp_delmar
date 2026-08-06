<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { push } from 'notivue'
import { Times, Plus } from '@primeicons/vue'
import { Form } from '@primevue/forms'
import { zodResolver } from '@primevue/forms/resolvers/zod'
import { useRecetasStore } from '@/stores/recetas'
import { useTiposRecetaStore } from '@/stores/tiposReceta'
import { useProductsStore } from '@/stores/products'
import { RecetaZod } from '@/forms/recetas.forms'

const visible = defineModel('visible', { type: Boolean, default: false })
const props = defineProps({
  receta: {
    type: Object,
    default: null,
  },
})

const recetasStore = useRecetasStore()
const tiposRecetaStore = useTiposRecetaStore()
const productsStore = useProductsStore()

onMounted(() => {
  tiposRecetaStore.fetchTipos()
  productsStore.fetchProducts()
})

const isEditing = computed(() => Boolean(props.receta))

const resolver = zodResolver(RecetaZod.base())
const initialValues = computed(() => {
  if (!props.receta) {
    return {
      nombre: '',
      tipo_receta: null,
      porciones: null,
      preparacion: '',
      precio_venta: 0,
    }
  }

  return {
    nombre: props.receta.nombre,
    tipo_receta: props.receta.tipo_receta_id,
    porciones: props.receta.porciones !== null ? Number(props.receta.porciones) : null,
    preparacion: props.receta.preparacion ?? '',
    precio_venta: Number(props.receta.precio_venta),
  }
})

function emptyIngrediente() {
  return { producto_id: null, cantidad: null, observacion: '' }
}

const ingredientes = ref([emptyIngrediente()])
const ingredientesError = ref(null)
const submitError = ref(null)

function resetIngredientes() {
  if (props.receta?.ingredientes?.length) {
    ingredientes.value = props.receta.ingredientes.map((ingrediente) => ({
      producto_id: ingrediente.producto_id,
      // null se conserva: es un ingrediente "al gusto", no un cero.
      cantidad: ingrediente.cantidad === null ? null : Number(ingrediente.cantidad),
      observacion: ingrediente.observacion ?? '',
    }))
  } else {
    ingredientes.value = [emptyIngrediente()]
  }
}

watch(visible, (isVisible) => {
  if (isVisible) resetIngredientes()
})

// receta_ingrediente tiene UNIQUE (receta_id, producto_id): un insumo no puede
// repetirse. Cada fila ofrece sólo los que no están elegidos en las otras, así
// el caso no llega a pasar en vez de fallar al guardar.
function opcionesPara(index) {
  const usados = new Set(
    ingredientes.value
      .filter((ingrediente, i) => i !== index && ingrediente.producto_id)
      .map((ingrediente) => String(ingrediente.producto_id)),
  )
  return productsStore.products.filter((producto) => !usados.has(String(producto.id)))
}

function addIngrediente() {
  ingredientes.value.push(emptyIngrediente())
}

function removeIngrediente(index) {
  ingredientes.value.splice(index, 1)
}

function close() {
  visible.value = false
  submitError.value = null
  ingredientesError.value = null
}

async function onSubmit({ valid, values, reset }) {
  // Un ingrediente vale con sólo elegir el insumo: sin cantidad queda como
  // "al gusto".
  const validIngredientes = ingredientes.value.filter((ingrediente) => ingrediente.producto_id)
  ingredientesError.value = validIngredientes.length ? null : 'Agrega al menos un ingrediente'

  if (!valid || !validIngredientes.length) return

  submitError.value = null

  const payload = {
    nombre: values.nombre,
    porciones: values.porciones,
    preparacion: values.preparacion || null,
    precio_venta: values.precio_venta,
    ingredientes: validIngredientes.map((ingrediente) => ({
      producto_id: ingrediente.producto_id,
      cantidad: ingrediente.cantidad || null,
      observacion: ingrediente.observacion?.trim() || null,
    })),
  }

  const isExistingTipo = tiposRecetaStore.tipos.some((tipo) => String(tipo.id) === String(values.tipo_receta))
  if (isExistingTipo) {
    payload.tipo_receta_id = values.tipo_receta
  } else if (typeof values.tipo_receta === 'string' && values.tipo_receta.trim()) {
    payload.tipo_receta_nombre = values.tipo_receta.trim()
  }

  try {
    if (isEditing.value) {
      await recetasStore.updateReceta(props.receta.id, payload)
      push.success('Receta actualizada correctamente.')
    } else {
      await recetasStore.createReceta(payload)
      push.success('Receta guardada correctamente.')
    }

    // El back crea el tipo nuevo sobre la marcha; sin refrescar, el Select se
    // queda sin esa opción y al reabrir muestra el id pelado.
    if (payload.tipo_receta_nombre) await tiposRecetaStore.fetchTipos()

    reset()
    close()
  } catch (e) {
    const message = e.response?.data?.message ?? 'No se pudo guardar la receta.'
    submitError.value = message
    push.error(message)
  }
}
</script>

<template>
  <Dialog v-model:visible="visible" modal :header="isEditing ? 'Editar receta' : 'Nueva receta'" class="w-[95vw] max-w-lg" @hide="close">
    <Form :resolver="resolver" v-slot="$form" :initialValues="initialValues" class="flex flex-col gap-3" @submit="onSubmit">
      <div class="flex flex-col gap-1">
        <label class="text-sm font-medium" for="nombre">Nombre</label>
        <InputText id="nombre" name="nombre" placeholder="Ej: Torta de Chocolate (8 personas)" :invalid="$form.nombre?.invalid" fluid />
        <Transition>
          <Message v-if="$form.nombre?.invalid" severity="error" variant="simple" size="small">
            {{ $form.nombre.error?.message }}
          </Message>
        </Transition>
      </div>

      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div class="flex flex-col gap-1">
          <label class="text-sm font-medium" for="tipo_receta">Tipo</label>
          <Select
            id="tipo_receta"
            name="tipo_receta"
            :options="tiposRecetaStore.tipos"
            optionLabel="nombre"
            optionValue="id"
            editable
            placeholder="Elegir o escribir un tipo nuevo"
            :loading="tiposRecetaStore.loading"
            :invalid="$form.tipo_receta?.invalid"
            fluid
          />
          <Transition>
            <Message v-if="$form.tipo_receta?.invalid" severity="error" variant="simple" size="small">
              {{ $form.tipo_receta.error?.message }}
            </Message>
          </Transition>
        </div>
        <div class="flex flex-col gap-1">
          <label class="text-sm font-medium" for="porciones">Porciones</label>
          <InputNumber id="porciones" name="porciones" :min="1" :invalid="$form.porciones?.invalid" fluid />
          <Transition>
            <Message v-if="$form.porciones?.invalid" severity="error" variant="simple" size="small">
              {{ $form.porciones.error?.message }}
            </Message>
          </Transition>
        </div>
      </div>

      <div class="flex flex-col gap-1">
        <label class="text-sm font-medium" for="precio_venta">Precio de venta</label>
        <InputNumber id="precio_venta" name="precio_venta" mode="currency" currency="CLP" locale="es-CL" :min="0" :invalid="$form.precio_venta?.invalid" fluid />
        <Transition>
          <Message v-if="$form.precio_venta?.invalid" severity="error" variant="simple" size="small">
            {{ $form.precio_venta.error?.message }}
          </Message>
        </Transition>
      </div>

      <div class="flex flex-col gap-1">
        <label class="text-sm font-medium" for="preparacion">Preparación</label>
        <!-- autoResize: el campo crece con el texto en vez de dejar al usuario
             escribiendo dentro de una ventanita de tres líneas. -->
        <Textarea
          id="preparacion"
          name="preparacion"
          placeholder="Un paso por línea. Ej:&#10;Precalentar el horno a 150 °C.&#10;Batir los huevos con el azúcar."
          :invalid="$form.preparacion?.invalid"
          rows="6"
          autoResize
          fluid
        />
        <Transition>
          <Message v-if="$form.preparacion?.invalid" severity="error" variant="simple" size="small">
            {{ $form.preparacion.error?.message }}
          </Message>
        </Transition>
      </div>

      <div class="flex flex-col gap-2">
        <label class="text-sm font-medium">Ingredientes</label>

        <p class="text-xs text-u-primary-500">
          Deja la cantidad vacía si el ingrediente va "al gusto". Esos no suman al costo estimado.
        </p>

        <div v-for="(ingrediente, index) in ingredientes" :key="index" class="flex flex-col gap-1">
          <div class="grid grid-cols-[1fr_5rem_auto] items-center gap-2 sm:grid-cols-[1fr_6rem_auto]">
            <Select v-model="ingrediente.producto_id" :options="opcionesPara(index)" optionLabel="nombre" optionValue="id" placeholder="Insumo" :loading="productsStore.loading" filter fluid />
            <InputNumber v-model="ingrediente.cantidad" placeholder="Al gusto" :min="0.001" fluid />
            <!-- Con un solo ingrediente no se puede quitar: la receta quedaría
                 sin ninguno, que no es un estado válido. -->
            <Button v-if="ingredientes.length > 1" severity="danger" variant="text" rounded type="button" :aria-label="`Quitar ingrediente ${index + 1}`" @click="removeIngrediente(index)">
              <Times :size="16" />
            </Button>
          </div>

          <!-- Para lo que no es cantidad: "M", "2 Cdas", "a temperatura ambiente". -->
          <InputText
            v-model="ingrediente.observacion"
            placeholder="Nota opcional: M, 2 Cdas, picado fino..."
            :aria-label="`Nota del ingrediente ${index + 1}`"
            class="py-1! text-sm!"
            fluid
          />
        </div>

        <!-- El tile va debajo de las filas porque el ingrediente nuevo se
             agrega al final: el botón queda donde va a aparecer la fila. -->
        <button
          type="button"
          class="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-u-primary-300 bg-u-primary-100/30 text-sm font-medium text-u-primary-900 transition-colors hover:bg-u-primary-100/60"
          @click="addIngrediente"
        >
          <Plus :size="16" />
          Agregar ingrediente
        </button>

        <Transition>
          <Message v-if="ingredientesError" severity="error" variant="simple" size="small">
            {{ ingredientesError }}
          </Message>
        </Transition>
      </div>

      <p v-if="submitError" class="text-sm text-red-600">{{ submitError }}</p>

      <div class="flex justify-end gap-2">
        <Button label="Cancelar" severity="secondary" outlined rounded type="button" @click="close" />
        <Button label="Guardar" severity="primary" rounded type="submit" :loading="isEditing ? recetasStore.updating : recetasStore.creating" />
      </div>
    </Form>
  </Dialog>
</template>
