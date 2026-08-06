<script setup>
import { computed, onMounted, ref } from 'vue'
import { push } from 'notivue'
import { Form } from '@primevue/forms'
import { zodResolver } from '@primevue/forms/resolvers/zod'
import { useCajasStore } from '@/stores/cajas'
import { useCategoriasStore } from '@/stores/categorias'
import { useAppConfirm } from '@/composables/useConfirmDialog'
import { CajaZod } from '@/forms/cajas.forms'

const visible = defineModel('visible', { type: Boolean, default: false })
const props = defineProps({
  caja: {
    type: Object,
    default: null,
  },
  // Cuántos insumos tiene la caja. Con null (quien abre el diálogo no lo sabe)
  // el botón de baja queda habilitado y el back decide.
  insumos: {
    type: Number,
    default: null,
  },
})

// La página decide a dónde ir después de dar de baja: el diálogo no sabe desde
// dónde lo abrieron.
const emit = defineEmits(['eliminada'])

const cajasStore = useCajasStore()
const categoriasStore = useCategoriasStore()
const confirm = useAppConfirm()

onMounted(() => {
  categoriasStore.fetchCategorias()
})

const isEditing = computed(() => Boolean(props.caja))

// Una caja con insumos no se puede dar de baja: quedarían fuera del listado de
// Stock sin forma de llegar a ellos.
const bloqueaBaja = computed(() => props.insumos > 0)

const resolver = zodResolver(CajaZod.base())
const initialValues = computed(() => {
  if (!props.caja) return { nombre: '', categoria: '', descripcion: '' }

  return {
    nombre: props.caja.nombre,
    categoria: props.caja.categoria_id ?? '',
    descripcion: props.caja.descripcion ?? '',
  }
})
const submitError = ref(null)

function close() {
  visible.value = false
  submitError.value = null
}

function confirmDelete() {
  confirm.ask({
    header: 'Dar de baja la caja',
    severity: 'danger',
    confirmar: 'Sí, dar de baja la caja',
    cancelar: 'No, mantenerla activa',
    message: `"${props.caja.nombre}" va a dejar de aparecer en el listado. Sus datos no se borran.`,
    accept: async () => {
      try {
        await cajasStore.deleteCaja(props.caja.id)
        push.success('Caja dada de baja.')
        close()
        emit('eliminada')
      } catch (e) {
        // El back rechaza la baja si la caja todavía tiene insumos.
        push.error(e.response?.data?.message ?? 'No se pudo dar de baja la caja.')
      }
    },
  })
}

async function onSubmit({ valid, values, reset }) {
  if (!valid) return

  submitError.value = null

  const payload = {
    nombre: values.nombre,
    descripcion: values.descripcion || null,
  }

  const categoria = values.categoria
  const isExistingCategoria = categoriasStore.categorias.some((c) => String(c.id) === String(categoria))

  if (isExistingCategoria) {
    payload.categoria_id = categoria
  } else if (typeof categoria === 'string' && categoria.trim()) {
    payload.categoria_nombre = categoria.trim()
  }

  try {
    if (isEditing.value) {
      await cajasStore.updateCaja(props.caja.id, payload)
      push.success('Caja actualizada correctamente.')
    } else {
      await cajasStore.createCaja(payload)
      push.success('Caja guardada correctamente.')
    }

    if (payload.categoria_nombre) await categoriasStore.fetchCategorias()

    reset()
    close()
  } catch (e) {
    const message = e.response?.data?.message ?? 'No se pudo guardar la caja.'
    submitError.value = message
    push.error(message)
  }
}
</script>

<template>
  <Dialog v-model:visible="visible" modal :header="isEditing ? 'Editar caja' : 'Nueva caja'" class="w-[95vw] max-w-md" @hide="close">
    <Form :resolver="resolver" v-slot="$form" :initialValues="initialValues" class="flex flex-col gap-3" @submit="onSubmit">
      <div class="flex flex-col gap-1">
        <label class="text-sm font-medium" for="nombre">Nombre</label>
        <InputText id="nombre" name="nombre" placeholder="Ej: Mantequilla, Harina, Chocolate" :invalid="$form.nombre?.invalid" fluid />
        <Transition>
          <Message v-if="$form.nombre?.invalid" severity="error" variant="simple" size="small">
            {{ $form.nombre.error?.message }}
          </Message>
        </Transition>
      </div>

      <div class="flex flex-col gap-1">
        <label class="text-sm font-medium" for="categoria">Categoría</label>
        <Select
          id="categoria"
          name="categoria"
          :options="categoriasStore.categorias"
          optionLabel="nombre"
          optionValue="id"
          editable
          placeholder="Elegir o escribir una categoría nueva"
          :loading="categoriasStore.loading"
          :invalid="$form.categoria?.invalid"
          fluid
        />
        <Transition>
          <Message v-if="$form.categoria?.invalid" severity="error" variant="simple" size="small">
            {{ $form.categoria.error?.message }}
          </Message>
        </Transition>
      </div>

      <div class="flex flex-col gap-1">
        <label class="text-sm font-medium" for="descripcion">Descripción</label>
        <Textarea id="descripcion" name="descripcion" :invalid="$form.descripcion?.invalid" rows="2" placeholder="Ej: Familia de insumos lácteos para postres" fluid />
        <Transition>
          <Message v-if="$form.descripcion?.invalid" severity="error" variant="simple" size="small">
            {{ $form.descripcion.error?.message }}
          </Message>
        </Transition>
      </div>

      <p v-if="submitError" class="text-sm text-red-600">{{ submitError }}</p>

      <!-- El motivo va junto al botón deshabilitado: si no, queda apagado sin
           que se sepa por qué. -->
      <p v-if="isEditing && bloqueaBaja" class="text-xs text-gray-500">
        Para dar de baja la caja, primero transfiere sus insumos a otra caja o elimínalos.
      </p>

      <div class="flex items-center gap-2">
        <!-- La baja sólo tiene sentido sobre una caja que ya existe. -->
        <Button
          v-if="isEditing"
          label="Dar de baja"
          severity="danger"
          variant="text"
          rounded
          type="button"
          :disabled="bloqueaBaja"
          :loading="cajasStore.deleting"
          @click="confirmDelete"
        />

        <div class="ml-auto flex gap-2">
          <Button label="Cancelar" severity="secondary" outlined rounded type="button" @click="close" />
          <Button label="Guardar" severity="primary" rounded type="submit" :loading="isEditing ? cajasStore.updating : cajasStore.creating" />
        </div>
      </div>
    </Form>
  </Dialog>
</template>
