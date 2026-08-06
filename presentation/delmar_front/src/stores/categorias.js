import { defineStore } from 'pinia'
import { ref } from 'vue'

import { publicApi } from '@/api/publicApi'

export const useCategoriasStore = defineStore('categorias', () => {
  const categorias = ref([])
  const loading = ref(false)
  const error = ref(null)

  async function fetchCategorias() {
    loading.value = true
    error.value = null
    try {
      const { data } = await publicApi.get('/categorias')
      categorias.value = data
    } catch (e) {
      error.value = e
    } finally {
      loading.value = false
    }
  }

  return { categorias, loading, error, fetchCategorias }
})
