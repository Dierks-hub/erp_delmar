import { defineStore } from 'pinia'
import { ref } from 'vue'

import { publicApi } from '@/api/publicApi'

export const useTiposRecetaStore = defineStore('tiposReceta', () => {
  const tipos = ref([])
  const loading = ref(false)
  const error = ref(null)

  async function fetchTipos() {
    loading.value = true
    error.value = null
    try {
      const { data } = await publicApi.get('/tipos-receta')
      tipos.value = data
    } catch (e) {
      error.value = e
    } finally {
      loading.value = false
    }
  }

  return { tipos, loading, error, fetchTipos }
})
