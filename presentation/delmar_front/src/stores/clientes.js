import { defineStore } from 'pinia'
import { ref } from 'vue'

import { publicApi } from '@/api/publicApi'

export const useClientesStore = defineStore('clientes', () => {
  const clientes = ref([])
  const loading = ref(false)
  const error = ref(null)

  const creating = ref(false)
  const updating = ref(false)
  const deleting = ref(false)

  async function fetchClientes() {
    loading.value = true
    error.value = null
    try {
      const { data } = await publicApi.get('/clientes')
      clientes.value = data
    } catch (e) {
      error.value = e
    } finally {
      loading.value = false
    }
  }

  async function createCliente(payload) {
    creating.value = true
    try {
      const { data } = await publicApi.post('/clientes', payload)
      clientes.value.push(data)
      return data
    } finally {
      creating.value = false
    }
  }

  async function updateCliente(id, payload) {
    updating.value = true
    try {
      const { data } = await publicApi.put(`/clientes/${id}`, payload)
      const index = clientes.value.findIndex((cliente) => cliente.id === data.id)
      if (index !== -1) clientes.value[index] = data
      return data
    } finally {
      updating.value = false
    }
  }

  async function deleteCliente(id) {
    deleting.value = true
    try {
      await publicApi.delete(`/clientes/${id}`)
      clientes.value = clientes.value.filter((cliente) => cliente.id !== id)
    } finally {
      deleting.value = false
    }
  }

  return {
    clientes,
    loading,
    error,
    fetchClientes,
    creating,
    createCliente,
    updating,
    updateCliente,
    deleting,
    deleteCliente,
  }
})
