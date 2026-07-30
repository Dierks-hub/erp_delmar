import { defineStore } from 'pinia'
import { ref } from 'vue'

import { publicApi } from '@/api/publicApi'

export const useProductsStore = defineStore('products', () => {
  const products = ref([])
  const loading = ref(false)
  const error = ref(null)

  async function fetchProducts() {
    loading.value = true
    error.value = null
    try {
      const { data } = await publicApi.get('/products')
      products.value = data
    } catch (e) {
      error.value = e
    } finally {
      loading.value = false
    }
  }

  return { products, loading, error, fetchProducts }
})