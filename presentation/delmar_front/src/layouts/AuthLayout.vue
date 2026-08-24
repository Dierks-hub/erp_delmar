<script setup>
import { RouterView } from 'vue-router'
</script>

<template>
  <!-- Sin navbar ni sidebar: quien está acá todavía no tiene sesión. -->
  <div class="font-base-inter">
    <RouterView />
  </div>
</template>
