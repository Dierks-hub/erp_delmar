<script setup>
import { ref } from 'vue'
import { EllipsisV, ExclamationTriangle } from '@primeicons/vue'
import { isLowStock, stockLabel, contenidoLabel } from '@/utils/stock'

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
  <!-- El padding del body de Card viene en 1.25rem y es la mitad del alto de la
       fila; se baja por pt porque no es una clase del root. -->
  <Card class="rounded-2xl! shadow-sm!" :pt="{ body: { class: 'px-3! py-2!' } }">
    <template #content>
      <div class="flex items-center justify-between gap-2">
        <div class="min-w-0 flex-1">
          <p class="truncate text-sm font-semibold text-u-primary-900">{{ insumo.nombre }}</p>
          <p class="truncate text-xs text-u-primary-500">
            {{ insumo.marca_nombre ?? 'Sin marca' }} · {{ contenidoLabel(insumo) }} c/u
          </p>
        </div>

        <div class="flex shrink-0 items-center gap-1">
          <!-- El stock bajo es un color semántico, fuera del 60/30/10: se
               permite el chip rojo justamente porque aparece poco. -->
          <span
            class="flex items-center gap-1 whitespace-nowrap"
            :class="
              isLowStock(insumo)
                ? 'rounded-full bg-u-danger-50 px-2 py-0.5 text-xs font-semibold text-u-danger-700'
                : 'text-sm text-u-primary-500'
            "
          >
            <ExclamationTriangle v-if="isLowStock(insumo)" :size="14" />
            {{ stockLabel(insumo) }}
          </span>
          <!-- Botón propio y no el de PrimeVue: el suyo trae un padding que
               vuelve a estirar la altura de la fila. -->
          <button
            type="button"
            class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-u-primary-500 transition-colors hover:bg-u-primary-100"
            :aria-label="`Opciones de ${insumo.nombre}`"
            @click="menu.toggle($event)"
          >
            <EllipsisV :size="14" />
          </button>
        </div>
      </div>
      <Menu ref="menu" :model="items" popup class="w-auto rounded-2xl!" />
    </template>
  </Card>
</template>