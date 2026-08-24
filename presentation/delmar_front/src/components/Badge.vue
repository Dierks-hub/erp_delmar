<script>
// Fuera de `script setup` a propósito: `defineProps()` se iza fuera de setup(),
// así que no puede leer variables declaradas ahí adentro. Acá quedan en el
// ámbito del módulo y los validadores las alcanzan.

// Los hues viven en el @theme de main.css y acá se referencian por nombre. Este
// mapa es lo que permite que las clases queden estáticas: Tailwind compila
// leyendo el código fuente, así que un `bg-${color}-100` armado en tiempo de
// ejecución nunca llegaría al CSS. El color viaja como variable, no como clase.
export const hues = {
  red: 'var(--color-badge-red)',
  orange: 'var(--color-badge-orange)',
  yellow: 'var(--color-badge-yellow)',
  green: 'var(--color-badge-green)',
  cyan: 'var(--color-badge-cyan)',
  blue: 'var(--color-badge-blue)',
  violet: 'var(--color-badge-violet)',
  magenta: 'var(--color-badge-magenta)',
  gray: 'var(--color-badge-gray)',
}

export const variantes = ['soft', 'solid', 'outline', 'dot']
</script>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  color: {
    type: String,
    default: 'gray',
    validator: (value) => value in hues,
  },
  variant: {
    type: String,
    default: 'soft',
    validator: (value) => variantes.includes(value),
  },
})

// Una sola variable local; el resto (fondo, borde, texto y el punto) sale de
// mezclarla en style.css.
const estilo = computed(() => ({ '--c': hues[props.color] ?? hues.gray }))

// El punto reemplaza al color de fondo como marca: en outline es lo único que
// tiñe, y en dot acompaña al fondo suave.
const conPunto = computed(() => props.variant === 'dot' || props.variant === 'outline')
</script>

<template>
  <span class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ring-1 ring-inset" :class="`badge-${variant}`" :style="estilo">
    <span v-if="conPunto" class="badge-punto"></span>
    <slot />
  </span>
</template>
