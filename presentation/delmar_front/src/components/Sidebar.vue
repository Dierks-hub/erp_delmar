<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import Icon from '@/assets/icon/Icons.vue'

const router = useRouter()
const routes = computed(() => {
  const routesFiltered = router.getRoutes().filter((r) => r.meta.sidebar === true)
  return routesFiltered.sort((a, b) => a.meta.order - b.meta.order)
})
</script>

<template>
  <div class="fixed bottom-0 left-0 z-50 w-full bg-cobalt-blue rounded-t-4xl shadow-sm">
    <nav class="flex h-16 items-center justify-around text-xs text-white">
      <RouterLink
        v-for="route in routes"
        :key="route.name"
        :to="{ name: route.name }"
        v-slot="{ isExactActive }"
        class="flex flex-col items-center justify-center gap-1"
      >
        <span :class="isExactActive ? 'text-base-light' : 'text-white/50'">
          <Icon :name="route.meta.icon" size="30px" :filled="isExactActive" />
          <span class="sr-only">{{ route.meta.label }}</span>
        </span>
      </RouterLink>
    </nav>
  </div>
</template>
