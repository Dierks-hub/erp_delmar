<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { push } from 'notivue'
import { Box, Pencil, Trash, Camera, ChevronDown } from '@primeicons/vue'
import { useRecetasStore } from '@/stores/recetas'
import { useAppConfirm } from '@/composables/useConfirmDialog'
import { resolveUploadUrl } from '@/utils/uploads'
import { validarTipo, validarPeso, redimensionarImagen } from '@/utils/imagenes'
import NewRecetaDialog from './NewRecetaDialog.vue'

const route = useRoute()
const router = useRouter()
const recetasStore = useRecetasStore()
const confirm = useAppConfirm()

const showEditDialog = ref(false)
const fotoInput = ref(null)

onMounted(() => {
  recetasStore.fetchCurrentReceta(route.params.id)
})

function formatCurrency(value) {
  return new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
  }).format(Number(value))
}

function formatNumber(value) {
  return new Intl.NumberFormat('es-CL').format(Number(value))
}

// cantidad en null significa "al gusto": el ingrediente existe en la receta
// pero no tiene medida.
function cantidadLabel(ingrediente) {
  if (ingrediente.cantidad === null) return 'al gusto'
  const unidad = ingrediente.unidad_medida_nombre ?? ''
  return `${formatNumber(ingrediente.cantidad)} ${unidad.toLowerCase()}`.trim()
}

// La preparación se guarda como texto plano con un paso por línea. Se parte acá
// para numerarla, así el dato sigue siendo simple y el formato es cosa de la
// vista.
const pasos = computed(() =>
  (recetasStore.currentReceta?.preparacion ?? '')
    .split('\n')
    .map((paso) => paso.trim())
    .filter(Boolean),
)

const pasosPreview = 4
const mostrarTodosLosPasos = ref(false)

const pasosVisibles = computed(() => (mostrarTodosLosPasos.value ? pasos.value : pasos.value.slice(0, pasosPreview)))

const sinCantidad = computed(() => recetasStore.currentReceta?.ingredientes?.filter((i) => i.cantidad === null).length ?? 0)

function triggerFotoInput() {
  fotoInput.value?.click()
}

async function onFotoSelected(event) {
  const file = event.target.files?.[0]
  event.target.value = ''
  if (!file) return

  // El tipo se valida primero para cortar rápido. El peso, después de
  // redimensionar: una foto de celular de 8 MB no debería rechazarse cuando lo
  // que se va a subir son 250 KB.
  const errorTipo = validarTipo(file)
  if (errorTipo) {
    push.error(errorTipo)
    return
  }

  const imagen = await redimensionarImagen(file)

  const errorPeso = validarPeso(imagen)
  if (errorPeso) {
    push.error(errorPeso)
    return
  }

  try {
    await recetasStore.uploadFoto(route.params.id, imagen)
    push.success('Foto actualizada.')
  } catch (e) {
    push.error(e.response?.data?.message ?? 'No se pudo subir la foto.')
  }
}

function confirmDelete() {
  const receta = recetasStore.currentReceta
  confirm.ask({
    header: 'Eliminar receta',
    severity: 'danger',
    confirmar: 'Sí, eliminar la receta',
    cancelar: 'No, mantenerla',
    message: `¿Seguro que quieres eliminar "${receta.nombre}"? Esta acción no se puede deshacer.`,
    accept: async () => {
      try {
        await recetasStore.deleteReceta(receta.id)
        push.success('Receta eliminada.')
        router.push({ name: 'recetas' })
      } catch (e) {
        push.error(e.response?.data?.message ?? 'No se pudo eliminar la receta.')
      }
    },
  })
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <p v-if="recetasStore.currentRecetaError" class="text-red-600">No se pudo cargar la receta.</p>
    <p v-else-if="recetasStore.loadingCurrentReceta" class="text-gray-500">Cargando...</p>

    <template v-else-if="recetasStore.currentReceta">
      <div class="relative flex h-56 items-center justify-center overflow-hidden rounded-2xl bg-u-primary-50">
        <img v-if="recetasStore.currentReceta.foto" :src="resolveUploadUrl(recetasStore.currentReceta.foto)" :alt="recetasStore.currentReceta.nombre" class="h-full w-full object-cover" />
        <Box v-else class="text-gray-400" :size="48" />

        <!-- Velos oscuros arriba y abajo: el texto va sobre la foto, que puede
             ser de cualquier color. -->
        <div class="pointer-events-none absolute inset-x-0 top-0 h-24 bg-linear-to-b from-black/70 via-black/30 to-transparent"></div>
        <div class="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-linear-to-t from-black/70 via-black/30 to-transparent"></div>

        <div class="absolute top-2 right-2 left-2 flex items-start justify-between gap-2">
          <h1 class="min-w-0 truncate text-lg font-semibold text-white [text-shadow:0_1px_3px_rgb(0_0_0/0.7)]">
            {{ recetasStore.currentReceta.nombre }}
          </h1>

          <div class="flex shrink-0 gap-1">
            <button type="button" class="flex h-9 w-9 items-center justify-center rounded-full bg-white/85 text-u-primary-900 shadow-sm backdrop-blur-sm transition-colors hover:bg-white" aria-label="Editar receta" @click="showEditDialog = true">
              <Pencil :size="16" />
            </button>
            <button type="button" class="flex h-9 w-9 items-center justify-center rounded-full bg-white/85 text-u-danger-600 shadow-sm backdrop-blur-sm transition-colors hover:bg-white" aria-label="Eliminar receta" @click="confirmDelete">
              <Trash :size="16" />
            </button>
          </div>
        </div>

        <!-- Misma estructura que la fila de arriba: dato a la izquierda, acción
             a la derecha, con el mismo margen para que las columnas se alineen. -->
        <div class="absolute right-2 bottom-2 left-2 flex items-center justify-between gap-2">
          <p class="min-w-0 truncate text-sm text-white [text-shadow:0_1px_3px_rgb(0_0_0/0.7)]">
            <span v-if="recetasStore.currentReceta.tipo_receta_nombre"> {{ recetasStore.currentReceta.tipo_receta_nombre }} · </span>
            {{ formatCurrency(recetasStore.currentReceta.precio_venta) }}
            <span v-if="recetasStore.currentReceta.porciones"> · {{ formatNumber(recetasStore.currentReceta.porciones) }} porciones </span>
          </p>

          <button
            type="button"
            class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/85 text-u-primary-900 shadow-sm backdrop-blur-sm transition-colors hover:bg-white"
            aria-label="Cambiar foto"
            :disabled="recetasStore.uploadingFoto"
            @click="triggerFotoInput"
          >
            <Camera :size="16" />
          </button>
        </div>

        <input ref="fotoInput" type="file" accept="image/jpeg,image/png,image/webp" class="hidden" @change="onFotoSelected" />
      </div>

      <div class="flex flex-col gap-2">
        <h2 class="text-sm font-semibold text-u-primary-900">Ingredientes</h2>
        <ul class="flex flex-col gap-1">
          <li v-for="ingrediente in recetasStore.currentReceta.ingredientes" :key="ingrediente.id" class="flex justify-between gap-3 text-sm text-u-primary-500">
            <span class="min-w-0">
              {{ ingrediente.producto_nombre }}
              <span v-if="ingrediente.observacion" class="text-xs">({{ ingrediente.observacion }})</span>
            </span>
            <!-- Sin cantidad es un ingrediente "al gusto", no un cero. -->
            <span class="shrink-0" :class="{ italic: ingrediente.cantidad === null }">
              {{ cantidadLabel(ingrediente) }}
            </span>
          </li>
        </ul>

        <p v-if="sinCantidad" class="text-xs text-u-primary-500">{{ sinCantidad === 1 ? 'Un ingrediente va' : `${sinCantidad} ingredientes van` }} al gusto, así que no suman al costo estimado.</p>
      </div>

      <div v-if="pasos.length" class="flex flex-col gap-2">
        <h2 class="text-sm font-semibold text-u-primary-900">Preparación</h2>

        <!-- Se recorta por cantidad de pasos y no por alto: así nunca queda una
             línea cortada al medio ni hace falta un degradado encima. -->
        <ol class="flex list-inside list-decimal flex-col gap-2 text-sm text-u-primary-900">
          <li v-for="(paso, index) in pasosVisibles" :key="index">{{ paso }}</li>
        </ol>

        <button v-if="pasos.length > pasosPreview" type="button" class="mx-auto mb-4 flex w-fit items-center gap-1 text-sm font-medium text-u-primary-900" :aria-expanded="mostrarTodosLosPasos" @click="mostrarTodosLosPasos = !mostrarTodosLosPasos">
          {{ mostrarTodosLosPasos ? 'Ver menos' : 'Ver resto' }}
          <ChevronDown :size="14" class="transition-transform" :class="{ 'rotate-180': mostrarTodosLosPasos }" />
        </button>
      </div>

      <NewRecetaDialog v-model:visible="showEditDialog" :receta="recetasStore.currentReceta" />
    </template>
  </div>
</template>
