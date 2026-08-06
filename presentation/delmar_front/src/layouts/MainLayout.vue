<script setup>
import { RouterView, useRoute } from 'vue-router'
import Sidebar from '@/components/Sidebar.vue'
import Navbar from '@/components/Navbar.vue'

const route = useRoute()
</script>

<template>
  <div class="flex min-h-screen flex-col bg-base-light font-base-inter">
    <Navbar :title="route.meta.label" />
    <div class="flex flex-1">
      <Sidebar />
      <main class="flex-1 -mt-6 mb-4 rounded-t-4xl bg-base-light p-4 pb-20 md:p-8">
        <RouterView></RouterView>
      </main>
    </div>
  </div>
</template>
/
