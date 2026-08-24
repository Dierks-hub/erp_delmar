import { defineStore } from 'pinia'
import { ref } from 'vue'

import { publicApi } from '@/api/publicApi'

export const useComprasStore = defineStore('compras', () => {
  const compras = ref([])
  const loading = ref(false)
  const error = ref(null)

  const creating = ref(false)
  const updating = ref(false)

  async function fetchCompras() {
    loading.value = true
    error.value = null
    try {
      const { data } = await publicApi.get('/compras')
      compras.value = data
    } catch (e) {
      error.value = e
    } finally {
      loading.value = false
    }
  }

  async function fetchCompraById(id) {
    const { data } = await publicApi.get(`/compras/${id}`)
    return data
  }

  async function createCompra(payload) {
    creating.value = true
    try {
      const { data } = await publicApi.post('/compras', payload)
      compras.value.unshift(data)
      return data
    } finally {
      creating.value = false
    }
  }

  async function updateCompra(id, payload) {
    updating.value = true
    try {
      const { data } = await publicApi.put(`/compras/${id}`, payload)
      const index = compras.value.findIndex((compra) => String(compra.id) === String(data.id))
      if (index !== -1) compras.value[index] = data
      return data
    } finally {
      updating.value = false
    }
  }

  return {
    compras,
    loading,
    error,
    fetchCompras,
    fetchCompraById,
    creating,
    createCompra,
    updating,
    updateCompra,
  }
})
