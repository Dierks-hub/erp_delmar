<script setup>
import { computed } from 'vue'
import { Box, ChevronRight } from '@primeicons/vue'
import { resolveUploadUrl } from '@/utils/uploads'
import { formatCurrency } from '@/utils/general'

const props = defineProps({
  receta: {
    type: Object,
    required: true,
  },
  // Segunda línea a medida. En el listado no se pasa y sale tipo · precio; en un
  // pedido sirve para poner la cantidad y el precio al que se vendió.
  detalle: {
    type: String,
    default: '',
  },
})

const conFoto = computed(() => Boolean(props.receta.foto))

// Sobre una foto conviene poco texto: tipo y precio alcanzan para elegir, el
// resto se ve entrando a la receta.
const detallePorDefecto = computed(() => [props.receta.tipo_receta_nombre, formatCurrency(props.receta.precio_venta)].filter(Boolean).join(' · '))
</script>

<template>
  <!-- La foto es el fondo de la card entera, no una miniatura: es lo que hace
       reconocible a la receta. El body va sin padding para que la imagen llegue
       a los bordes, y el aire se lo pone la fila de adentro. -->
  <Card class="overflow-hidden rounded-2xl! shadow-sm!" :pt="{ body: { class: 'p-0!' } }">
    <template #content>
      <!-- h-14 = min-h-10 + el py-2 que las otras cards ponen por padding: sin
           padding propio, el alto tiene que venir de acá. -->
      <div class="relative flex h-14 items-center gap-2 px-3">
        <img v-if="conFoto" :src="resolveUploadUrl(receta.foto)" :alt="receta.nombre" class="absolute inset-0 h-full w-full object-cover" />

        <!-- Velo de izquierda a derecha: el texto vive a la izquierda y ahí
             necesita fondo oscuro, mientras que la derecha deja ver la foto. -->
        <div v-if="conFoto" class="pointer-events-none absolute inset-0 bg-linear-to-r from-black/75 via-black/45 to-black/10"></div>

        <span v-else class="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-tinta/10 text-tinta-suave">
          <Box :size="20" />
        </span>

        <!-- relative: sin él el texto queda debajo del velo. -->
        <div class="relative min-w-0 flex-1">
          <p class="truncate text-sm font-semibold" :class="conFoto ? 'text-white [text-shadow:0_1px_3px_rgb(0_0_0/0.7)]' : 'text-tinta'">
            {{ receta.nombre }}
          </p>
          <p class="truncate text-xs" :class="conFoto ? 'text-white/85 [text-shadow:0_1px_3px_rgb(0_0_0/0.7)]' : 'text-tinta-suave'">
            {{ detalle || detallePorDefecto }}
          </p>
        </div>

        <!-- El chevron es lo que corresponde cuando la card lleva a algún lado.
             Donde no lleva a ninguna parte, quien la usa pone otra cosa: en un
             pedido, el total de la línea. `conFoto` va al slot porque el color
             del texto depende de si hay foto detrás. -->
        <div class="relative shrink-0">
          <slot name="trailing" :con-foto="conFoto">
            <ChevronRight :class="conFoto ? 'text-white/80' : 'text-tinta-tenue'" :size="20" />
          </slot>
        </div>
      </div>
    </template>
  </Card>
</template>
