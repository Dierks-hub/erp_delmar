<script setup>
import { Search } from '@primeicons/vue'
import Icon from '@/assets/icon/Icons.vue'
</script>

<template>
  <nav class="flex flex-row items-center justify-end gap-6 h-20 w-full px-4">
    <button type="button" class="text-cobalt-blue" aria-label="Notificaciones">
      <Icon name="notification" size="30px" />
    </button>
    <button type="button" class="text-cobalt-blue" aria-label="Menú">
      <Icon name="menu" size="30px" />
    </button>
  </nav>
</template>
