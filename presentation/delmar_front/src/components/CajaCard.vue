<script setup>
import { FolderOpen, ChevronRight } from '@primeicons/vue'

defineProps({
  caja: {
    type: Object,
    required: true,
  },
})
</script>

<template>
  <!-- El padding del body de Card viene en 1.25rem y es la mitad del alto de la
       fila; se baja por pt porque no es una clase del root. -->
  <Card class="rounded-2xl! shadow-sm!" :pt="{ body: { class: 'px-3! py-2!' } }">
    <template #content>
      <!-- min-h-10 en todas las cards de lista: es lo que las deja del mismo
           alto aunque una traiga ícono, otra avatar y otra sólo texto. -->
      <div class="flex min-h-10 items-center gap-2">
        <!-- 10%: el ícono y el chevron son lo único con color de la fila. -->
        <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-tinta/10 text-tinta">
          <FolderOpen :size="20" />
        </span>

        <div class="min-w-0 flex-1">
          <p class="truncate text-sm font-semibold text-tinta">{{ caja.nombre }}</p>
          <p class="truncate text-xs text-tinta-suave">{{ caja.categoria_nombre ?? 'Sin categoría' }}</p>
        </div>

        <ChevronRight class="shrink-0 text-tinta-tenue" :size="20" />
      </div>
    </template>
  </Card>
</template>
