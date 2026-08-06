import { defineStore } from 'pinia'
import { ref } from 'vue'

import { publicApi } from '@/api/publicApi'

export const useUnidadesStore = defineStore('unidades', () => {
  const unidades = ref([])
  const loading = ref(false)
  const error = ref(null)

  async function fetchUnidades() {
    loading.value = true
    error.value = null
    try {
      const { data } = await publicApi.get('/unidades-medida')
      unidades.value = data
    } catch (e) {
      error.value = e
    } finally {
      loading.value = false
    }
  }

  return { unidades, loading, error, fetchUnidades }
})
