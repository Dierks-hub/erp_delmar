import { defineStore } from 'pinia'
import { ref } from 'vue'

import { publicApi } from '@/api/publicApi'

export const useClientesStore = defineStore('clientes', () => {
  const clientes = ref([])
  const loading = ref(false)
  const error = ref(null)

  const currentCliente = ref(null)
  const currentClienteId = ref(null)
  const loadingCurrentCliente = ref(false)
  const currentClienteError = ref(null)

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

  // Un cliente solo, para las vistas que no necesitan la lista entera (el
  // detalle de un pedido trae el cliente_id y nada más).
  async function fetchCurrentCliente(id) {
    // Al cambiar de cliente se limpia primero: los datos del anterior no están
    // desactualizados, están mal.
    if (String(currentClienteId.value) !== String(id)) {
      currentCliente.value = null
      currentClienteId.value = id
    }

    loadingCurrentCliente.value = true
    currentClienteError.value = null
    try {
      const { data } = await publicApi.get(`/clientes/${id}`)
      currentCliente.value = data
    } catch (e) {
      currentClienteError.value = e
    } finally {
      loadingCurrentCliente.value = false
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
    currentCliente,
    loadingCurrentCliente,
    currentClienteError,
    fetchCurrentCliente,
    creating,
    createCliente,
    updating,
    updateCliente,
    deleting,
    deleteCliente,
  }
})
