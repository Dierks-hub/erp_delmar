import { defineStore } from 'pinia'
import { ref } from 'vue'

import { publicApi } from '@/api/publicApi'

export const useMarcasStore = defineStore('marcas', () => {
  const marcas = ref([])
  const loading = ref(false)
  const error = ref(null)

  async function fetchMarcas() {
    loading.value = true
    error.value = null
    try {
      const { data } = await publicApi.get('/marcas')
      marcas.value = data
    } catch (e) {
      error.value = e
    } finally {
      loading.value = false
    }
  }

  return { marcas, loading, error, fetchMarcas }
})
