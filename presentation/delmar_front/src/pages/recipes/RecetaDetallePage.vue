<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { push } from 'notivue'
import { Box, Pencil, Trash, Camera, ShoppingBag, ListCheck, WindowMaximize } from '@primeicons/vue'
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

// La card muestra los primeros pasos y el resto se lee a pantalla completa, que
// es como se usa de verdad: con las manos ocupadas y el teléfono apoyado.
const pasosPreview = 4
const mostrarPreparacion = ref(false)

const pasosVisibles = computed(() => pasos.value.slice(0, pasosPreview))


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
    confirm.avisar({ header: 'Revisa el archivo', message: errorTipo, severity: 'danger' })
    return
  }

  const imagen = await redimensionarImagen(file)

  const errorPeso = validarPeso(imagen)
  if (errorPeso) {
    confirm.avisar({ header: 'Revisa el archivo', message: errorPeso, severity: 'danger' })
    return
  }

  try {
    await recetasStore.uploadFoto(route.params.id, imagen)
    push.success('Foto actualizada.')
  } catch (e) {
    confirm.avisarError(e, 'No se pudo subir la foto.')
  }
}

function confirmDelete() {
  const receta = recetasStore.currentReceta
  confirm.ask({
    header: 'Eliminar receta',
    severity: 'danger',
    confirmar: 'Sí, eliminar',
    cancelar: 'No, mantenerla',
    message: `¿Seguro que quieres eliminar "${receta.nombre}"? Esta acción no se puede deshacer.`,
    accept: async () => {
      try {
        await recetasStore.deleteReceta(receta.id)
        push.success('Receta eliminada.')
        router.push({ name: 'recetas' })
      } catch (e) {
        confirm.avisarError(e, 'No se pudo eliminar la receta.')
      }
    },
  })
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <p v-if="recetasStore.currentRecetaError" class="text-u-danger-500">No se pudo cargar la receta.</p>
    <!-- Reproduce la estructura real: foto arriba y dos cards con su panel
         interior. Las medidas son las mismas (h-56 en la foto, p-4 en el body)
         para que nada se mueva al llegar los datos. -->
    <template v-else-if="recetasStore.loadingCurrentReceta">
      <Skeleton height="14rem" borderRadius="1rem" />

      <Card v-for="n in 2" :key="n" class="rounded-3xl! shadow-lg!" :pt="{ body: { class: 'p-4!' } }">
        <template #content>
          <div class="flex flex-col gap-2">
            <Skeleton width="9rem" height="1.1rem" />

            <div class="bg-tinta/5 flex flex-col gap-3 rounded-2xl px-4 py-3">
              <div v-for="fila in 4" :key="fila" class="flex justify-between gap-3">
                <Skeleton width="45%" height="0.8rem" />
                <Skeleton width="20%" height="0.8rem" />
              </div>
            </div>
          </div>
        </template>
      </Card>
    </template>

    <template v-else-if="recetasStore.currentReceta">
      <div class="relative flex h-56 items-center justify-center overflow-hidden rounded-2xl bg-tinta/5">
        <img v-if="recetasStore.currentReceta.foto" :src="resolveUploadUrl(recetasStore.currentReceta.foto)" :alt="recetasStore.currentReceta.nombre" class="h-full w-full object-cover" />
        <Box v-else class="text-tinta-tenue" :size="48" />

        <div class="pointer-events-none absolute inset-x-0 top-0 h-24 bg-linear-to-b from-black/70 via-black/30 to-transparent"></div>
        <div class="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-linear-to-t from-black/70 via-black/30 to-transparent"></div>

        <div class="absolute top-2 right-2 left-2 flex items-start justify-between gap-2">
          <h1 class="min-w-0 truncate text-lg font-semibold text-white [text-shadow:0_1px_3px_rgb(0_0_0/0.7)]">
            {{ recetasStore.currentReceta.nombre }}
          </h1>

          <div class="flex shrink-0 gap-1">

            <button type="button" class="flex h-9 w-9 items-center justify-center rounded-full bg-superficie/85 text-tinta shadow-sm backdrop-blur-sm transition-colors hover:bg-superficie" aria-label="Editar receta" @click="showEditDialog = true">
              <Pencil :size="16" />
            </button>
            <button type="button" class="flex h-9 w-9 items-center justify-center rounded-full bg-superficie/85 text-u-danger-600 shadow-sm backdrop-blur-sm transition-colors hover:bg-superficie dark:text-u-danger-400" aria-label="Eliminar receta" @click="confirmDelete">
              <Trash :size="16" />
            </button>
          </div>
        </div>

        <div class="absolute right-2 bottom-2 left-2 flex items-center justify-between gap-2">
          <p class="min-w-0 truncate text-sm text-white [text-shadow:0_1px_3px_rgb(0_0_0/0.7)]">
            <span v-if="recetasStore.currentReceta.tipo_receta_nombre"> {{ recetasStore.currentReceta.tipo_receta_nombre }} · </span>
            {{ formatCurrency(recetasStore.currentReceta.precio_venta) }}
            <span v-if="recetasStore.currentReceta.porciones"> · {{ formatNumber(recetasStore.currentReceta.porciones) }} porciones </span>
          </p>

          <button
            type="button"
            class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-superficie/85 text-tinta shadow-sm backdrop-blur-sm transition-colors hover:bg-superficie"
            aria-label="Cambiar foto"
            :disabled="recetasStore.uploadingFoto"
            @click="triggerFotoInput"
          >
            <Camera :size="16" />
          </button>
        </div>

        <input ref="fotoInput" type="file" accept="image/jpeg,image/png,image/webp" class="hidden" @change="onFotoSelected" />
      </div>

      <Card class="rounded-3xl! shadow-lg!" :pt="{ body: { class: 'p-4!' } }">
        <template #content>
          <section class="flex flex-col gap-2">
            <h2 class="flex items-center gap-2 text-base font-semibold text-tinta">
              <ShoppingBag class="text-tinta-suave" :size="18" />
              Ingredientes
            </h2>

            <div class="bg-tinta/5 rounded-2xl py-3 px-4">
              <dl class="flex flex-col gap-2 text-sm">
                <div v-for="ingrediente in recetasStore.currentReceta.ingredientes" :key="ingrediente.id" class="flex justify-between gap-3">
                  <dt class="min-w-0">
                    {{ ingrediente.producto_nombre }}
                    <br />
                    <span v-if="ingrediente.observacion" class="text-xs text-tinta-suave">({{ ingrediente.observacion }})</span>
                  </dt>
                  <!-- Sin cantidad es un ingrediente "al gusto", no un cero. -->
                  <dd class="shrink-0 text-right text-tinta font-semibold" :class="{ 'font-normal! italic': ingrediente.cantidad === null }">
                    {{ cantidadLabel(ingrediente) }}
                  </dd>
                </div>
              </dl>
            </div>
          </section>
        </template>
      </Card>

      <Card v-if="pasos.length" class="rounded-3xl! shadow-lg!" :pt="{ body: { class: 'p-4!' } }">
        <template #content>
          <section class="flex flex-col gap-2">
            <div class="flex items-center justify-between gap-2">
              <h2 class="flex items-center gap-2 text-base font-semibold text-tinta">
                <ListCheck class="text-tinta-suave" :size="18" />
                Preparación
              </h2>

              <Button severity="secondary" variant="text" rounded aria-label="Ver la preparación a pantalla completa" @click="mostrarPreparacion = true">
                <WindowMaximize :size="18" />
              </Button>
            </div>

            <!-- Se recorta por cantidad de pasos y no por alto: así nunca queda
                 una línea cortada al medio ni hace falta un degradado encima. -->
            <div class="bg-tinta/5 rounded-2xl py-3 px-4">
              <ol class="flex list-inside list-decimal flex-col gap-2 text-sm text-tinta">
                <li v-for="(paso, index) in pasosVisibles" :key="index">{{ paso }}</li>
              </ol>
            </div>

            <button v-if="pasos.length > pasosPreview" type="button" class="mx-auto flex w-fit items-center gap-1 text-sm font-medium text-tinta-suave" @click="mostrarPreparacion = true">
              Ver los {{ pasos.length }} pasos
            </button>
          </section>
        </template>
      </Card>

      <!-- Pantalla completa: se cocina con el teléfono apoyado y las manos
           ocupadas, así que el paso tiene que leerse de lejos. -->
      <Dialog v-model:visible="mostrarPreparacion" modal :header="recetasStore.currentReceta.nombre" class="h-dvh! max-h-none! w-screen! max-w-none! rounded-none!" :pt="{ content: { class: 'px-4! pb-8!' } }">
        <ol class="flex list-outside list-decimal flex-col gap-4 pl-5 text-base leading-relaxed text-tinta">
          <li v-for="(paso, index) in pasos" :key="index">{{ paso }}</li>
        </ol>
      </Dialog>

      <NewRecetaDialog v-model:visible="showEditDialog" :receta="recetasStore.currentReceta" />
    </template>
  </div>
</template>
