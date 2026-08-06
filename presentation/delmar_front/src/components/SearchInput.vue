<script setup>
import { Search } from '@primeicons/vue'

const model = defineModel({ type: String, default: '' })

defineProps({
  placeholder: {
    type: String,
    default: 'Buscar...',
  },
})
</script>

<template>
  <!-- IconField ya es position:relative, así que lo que venga por el slot
       `acciones` se posiciona contra él (ver el botón de filtros en Insumos).
       El pr-12 evita que el texto pase por debajo. -->
  <IconField>
    <InputIcon>
      <Search :size="16" />
    </InputIcon>
    <InputText
      v-model="model"
      :placeholder="placeholder"
      :class="['py-2! rounded-2xl!', $slots.acciones && 'pr-12!']"
      fluid
    />
    <slot name="acciones" />
  </IconField>
</template>