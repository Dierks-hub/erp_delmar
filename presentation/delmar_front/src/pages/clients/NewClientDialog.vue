<script setup>
import { computed, ref } from 'vue'
import { push } from 'notivue'
import { Form } from '@primevue/forms'
import { zodResolver } from '@primevue/forms/resolvers/zod'
import { useClientesStore } from '@/stores/clientes'
import { ClienteZod } from '@/forms/clientes.forms'

const visible = defineModel('visible', { type: Boolean, default: false })
const props = defineProps({
  client: {
    type: Object,
    default: null,
  },
})

const clientesStore = useClientesStore()

const isEditing = computed(() => Boolean(props.client))

const resolver = zodResolver(ClienteZod.base())
const initialValues = computed(() => {
  if (!props.client) {
    return {
      rut: '',
      nombre: '',
      email: '',
      telefono: '',
      direccion: '',
      notas: '',
    }
  }

  return {
    rut: props.client.rut ?? '',
    nombre: props.client.nombre,
    email: props.client.email ?? '',
    telefono: props.client.telefono ?? '',
    direccion: props.client.direccion ?? '',
    notas: props.client.notas ?? '',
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
    rut: values.rut || null,
    email: values.email || null,
    telefono: values.telefono || null,
    direccion: values.direccion || null,
    notas: values.notas || null,
  }

  try {
    if (isEditing.value) {
      await clientesStore.updateCliente(props.client.id, payload)
      push.success('Cliente actualizado correctamente.')
    } else {
      await clientesStore.createCliente(payload)
      push.success('Cliente guardado correctamente.')
    }
    reset()
    close()
  } catch (e) {
    const message = e.response?.data?.message ?? 'No se pudo guardar el cliente.'
    submitError.value = message
    push.error(message)
  }
}
</script>

<template>
  <Dialog v-model:visible="visible" modal :header="isEditing ? 'Editar cliente' : 'Nuevo cliente'" class="w-[95vw] max-w-md" @hide="close">
    <Form :resolver="resolver" v-slot="$form" :initialValues="initialValues" class="flex flex-col gap-3" @submit="onSubmit">
      <div class="flex flex-col gap-1">
        <label class="text-sm font-medium" for="nombre">Nombre</label>
        <InputText id="nombre" name="nombre" placeholder="Ej: Juan Pérez" :invalid="$form.nombre?.invalid" fluid />
        <Transition>
          <Message v-if="$form.nombre?.invalid" severity="error" variant="simple" size="small">
            {{ $form.nombre.error?.message }}
          </Message>
        </Transition>
      </div>

      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div class="flex flex-col gap-1">
          <label class="text-sm font-medium" for="rut">RUT</label>
          <InputText id="rut" name="rut" placeholder="12345678-9" :invalid="$form.rut?.invalid" fluid />
          <Transition>
            <Message v-if="$form.rut?.invalid" severity="error" variant="simple" size="small">
              {{ $form.rut.error?.message }}
            </Message>
          </Transition>
        </div>
        <div class="flex flex-col gap-1">
          <label class="text-sm font-medium" for="telefono">Teléfono</label>
          <InputText id="telefono" name="telefono" placeholder="+56 9 1234 5678" :invalid="$form.telefono?.invalid" fluid />
          <Transition>
            <Message v-if="$form.telefono?.invalid" severity="error" variant="simple" size="small">
              {{ $form.telefono.error?.message }}
            </Message>
          </Transition>
        </div>
      </div>

      <div class="flex flex-col gap-1">
        <label class="text-sm font-medium" for="email">Email</label>
        <InputText id="email" name="email" placeholder="cliente@ejemplo.com" :invalid="$form.email?.invalid" fluid />
        <Transition>
          <Message v-if="$form.email?.invalid" severity="error" variant="simple" size="small">
            {{ $form.email.error?.message }}
          </Message>
        </Transition>
      </div>

      <div class="flex flex-col gap-1">
        <label class="text-sm font-medium" for="direccion">Dirección</label>
        <InputText id="direccion" name="direccion" placeholder="Ej: Av. Siempre Viva 123" :invalid="$form.direccion?.invalid" fluid />
        <Transition>
          <Message v-if="$form.direccion?.invalid" severity="error" variant="simple" size="small">
            {{ $form.direccion.error?.message }}
          </Message>
        </Transition>
      </div>

      <div class="flex flex-col gap-1">
        <label class="text-sm font-medium" for="notas">Notas</label>
        <Textarea id="notas" name="notas" placeholder="Ej: Prefiere que lo contacten por WhatsApp" :invalid="$form.notas?.invalid" rows="2" fluid />
        <Transition>
          <Message v-if="$form.notas?.invalid" severity="error" variant="simple" size="small">
            {{ $form.notas.error?.message }}
          </Message>
        </Transition>
      </div>

      <p v-if="submitError" class="text-sm text-red-600">{{ submitError }}</p>

      <div class="flex justify-end gap-2">
        <Button label="Cancelar" severity="secondary" outlined rounded type="button" @click="close" />
        <Button label="Guardar" rounded type="submit" :loading="isEditing ? clientesStore.updating : clientesStore.creating" />
      </div>
    </Form>
  </Dialog>
</template>
