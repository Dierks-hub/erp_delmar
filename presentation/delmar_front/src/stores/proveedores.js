import { defineStore } from 'pinia'
import { ref } from 'vue'

import { publicApi } from '@/api/publicApi'

export const useProveedoresStore = defineStore('proveedores', () => {
  const proveedores = ref([])
  const loading = ref(false)
  const error = ref(null)

  const creating = ref(false)

  async function fetchProveedores() {
    loading.value = true
    error.value = null
    try {
      const { data } = await publicApi.get('/proveedores')
      proveedores.value = data
    } catch (e) {
      error.value = e
    } finally {
      loading.value = false
    }
  }

  async function createProveedor(payload) {
    creating.value = true
    try {
      const { data } = await publicApi.post('/proveedores', payload)
      proveedores.value.push(data)
      return data
    } finally {
      creating.value = false
    }
  }

  return { proveedores, loading, error, fetchProveedores, creating, createProveedor }
})
