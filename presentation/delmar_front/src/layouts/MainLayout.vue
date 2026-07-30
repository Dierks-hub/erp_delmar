<script setup>
import { RouterView } from 'vue-router'
import Sidebar from '@/components/Sidebar.vue'
import Navbar from '@/components/Navbar.vue'
</script>

<template>
  <div class="flex min-h-screen flex-col bg-base-light font-sans">
    <Navbar />
    <div class="flex flex-1">
      <Sidebar />
      <main class="flex-1 p-4 pb-20 md:p-8">
        <RouterView></RouterView>
      </main>
    </div>
  </div>
</template>