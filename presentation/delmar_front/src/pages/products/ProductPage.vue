<script setup>
import { computed, onMounted, ref } from 'vue'
import { Search } from '@primeicons/vue'
import { useProductsStore } from '@/stores/products'
import Icon from '@/assets/icon/Icons.vue'

const productsStore = useProductsStore()
const searchQuery = ref('')

const filteredProducts = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()
  if (!query) return productsStore.products
  return productsStore.products.filter((product) => product.nombre.toLowerCase().includes(query))
})

onMounted(() => {
  productsStore.fetchProducts()
})

function formatNumber(value) {
  return new Intl.NumberFormat('es-AR').format(Number(value))
}

function isLowStock(product) {
  return Number(product.stock_actual) <= Number(product.stock_minimo)
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <h1 class="text-xl font-semibold text-french-blue">Productos</h1>
    <IconField>
      <InputIcon>
        <Search :size="16" />
      </InputIcon>
      <InputText class="py-2! rounded-2xl!" v-model="searchQuery" placeholder="Buscar producto..." fluid />
    </IconField>

    <p v-if="productsStore.error" class="text-red-600">No se pudieron cargar los productos.</p>
    <p v-else-if="productsStore.loading" class="text-gray-500">Cargando productos...</p>
    <p v-else-if="!productsStore.products.length" class="text-gray-500">
      No hay productos cargados.
    </p>

    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <Card v-for="product in filteredProducts" :key="product.id">
        <template #content>
          <div class="flex items-center gap-2">
            <Avatar
              :label="product.nombre.charAt(0)"
              shape="circle"
              size="large"
              class="bg-cobalt-blue text-white"
            />
            <div class="flex flex-1 flex-col">
              <div class="flex items-center justify-between gap-2">
                <span class="text-base font-medium">{{ product.nombre }}</span>
                <span
                  class="text-xs"
                  :class="isLowStock(product) ? 'text-red-600' : 'text-gray-500'"
                >
                  Stock: {{ formatNumber(product.stock_actual) }}
                </span>
              </div>
              <Tag
                class="mr-auto"
                :value="product.activo ? 'Activo' : 'Inactivo'"
                :severity="product.activo ? 'success' : 'danger'"
              />
            </div>
          </div>
        </template>
      </Card>
    </div>

    <button
      type="button"
      class="fixed bottom-20 right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-cobalt-blue text-white shadow-lg md:right-8"
      aria-label="Nuevo producto"
    >
      <Icon name="box_add" size="26px" />
    </button>
  </div>
</template>
