<script setup>
import { ref } from 'vue'
import { EllipsisV, ExclamationTriangle } from '@primeicons/vue'
import { isLowStock, contenidoLabel, disponible, disponibleLabel, hayReserva, reservaLabel } from '@/utils/stock'

const props = defineProps({
  insumo: {
    type: Object,
    required: true,
  },
})

const emit = defineEmits(['editar', 'eliminar'])

const menu = ref(null)

const items = [
  { label: 'Editar', command: () => emit('editar', props.insumo) },
  { label: 'Eliminar', command: () => emit('eliminar', props.insumo) },
]
</script>

<template>
  <Card class="rounded-2xl! shadow-sm!" :pt="{ body: { class: 'px-3! py-2!' } }">
    <template #content>
      <div class="flex min-h-10 items-center justify-between gap-2">
        <div class="min-w-0 flex-1">
          <p class="truncate text-sm font-semibold text-tinta">{{ insumo.nombre }}</p>
          <p class="truncate text-xs text-tinta-suave">{{ insumo.marca_nombre ?? 'Sin marca' }} · {{ contenidoLabel(insumo) }} c/u</p>
        </div>

        <div class="flex shrink-0 items-center gap-1">
          <div class="flex flex-col items-end gap-0.5">
            <span class="flex items-center gap-1 whitespace-nowrap" :class="isLowStock(insumo) ? 'rounded-full bg-u-danger-500/15 px-2 py-0.5 text-xs font-semibold text-u-danger-700 dark:text-u-danger-400' : 'text-sm text-tinta-suave'">
              <ExclamationTriangle v-if="isLowStock(insumo)" :size="14" />
              {{ disponibleLabel(insumo) }}
            </span>
            <!-- Un disponible negativo son pedidos tomados que no alcanzan a
                 producirse con lo que hay en bodega. -->
            <span v-if="hayReserva(insumo)" class="whitespace-nowrap text-[11px]" :class="disponible(insumo) < 0 ? 'font-medium text-u-danger-600 dark:text-u-danger-400' : 'text-tinta'">
              {{ reservaLabel(insumo) }}
            </span>
          </div>
          <button type="button" class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-tinta-suave transition-colors hover:bg-tinta/10" :aria-label="`Opciones de ${insumo.nombre}`" @click="menu.toggle($event)">
            <EllipsisV :size="14" />
          </button>
        </div>
      </div>
      <Menu ref="menu" :model="items" popup class="w-auto rounded-2xl!" />
    </template>
  </Card>
</template>
