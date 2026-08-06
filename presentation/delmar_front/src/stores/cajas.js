import { defineStore } from 'pinia'
import { ref } from 'vue'

import { publicApi } from '@/api/publicApi'

export const useCajasStore = defineStore('cajas', () => {
  const cajas = ref([])
  const loading = ref(false)
  const error = ref(null)

  const creating = ref(false)
  const updating = ref(false)
  const deleting = ref(false)

  const currentCaja = ref(null)
  const currentCajaId = ref(null)
  const loadingCaja = ref(false)
  const currentCajaError = ref(null)

  async function fetchCajas() {
    loading.value = true
    error.value = null
    try {
      const { data } = await publicApi.get('/cajas')
      cajas.value = data
    } catch (e) {
      error.value = e
    } finally {
      loading.value = false
    }
  }

  async function fetchCaja(id) {
    // Al cambiar de caja se limpia primero: los datos de la anterior no están
    // desactualizados, están mal. Sin esto el encabezado del detalle muestra el
    // nombre de la caja anterior mientras carga la nueva, porque `cargandoCaja`
    // sólo tapa la vista cuando no hay ninguna caja cargada.
    if (String(currentCajaId.value) !== String(id)) {
      currentCaja.value = null
      currentCajaId.value = id
    }

    loadingCaja.value = true
    currentCajaError.value = null
    try {
      const { data } = await publicApi.get(`/cajas/${id}`)
      currentCaja.value = data
    } catch (e) {
      currentCajaError.value = e
    } finally {
      loadingCaja.value = false
    }
  }

  async function createCaja(payload) {
    creating.value = true
    try {
      const { data } = await publicApi.post('/cajas', payload)
      cajas.value.push(data)
      return data
    } finally {
      creating.value = false
    }
  }

  async function updateCaja(id, payload) {
    updating.value = true
    try {
      const { data } = await publicApi.put(`/cajas/${id}`, payload)

      const index = cajas.value.findIndex((caja) => caja.id === data.id)
      if (index !== -1) cajas.value[index] = data
      // La vista de detalle lee currentCaja, así que también se actualiza.
      if (currentCaja.value?.id === data.id) currentCaja.value = data

      return data
    } finally {
      updating.value = false
    }
  }

  // Baja lógica en el back: acá simplemente sale del listado.
  async function deleteCaja(id) {
    deleting.value = true
    try {
      await publicApi.delete(`/cajas/${id}`)
      cajas.value = cajas.value.filter((caja) => String(caja.id) !== String(id))
      // Los dos se limpian juntos: si quedara el id, un fetch posterior de esa
      // misma caja creería que ya está cargada y no limpiaría nada.
      if (String(currentCaja.value?.id) === String(id)) {
        currentCaja.value = null
        currentCajaId.value = null
      }
    } finally {
      deleting.value = false
    }
  }

  return {
    cajas,
    loading,
    error,
    fetchCajas,
    creating,
    createCaja,
    updating,
    updateCaja,
    deleting,
    deleteCaja,
    currentCaja,
    loadingCaja,
    currentCajaError,
    fetchCaja,
  }
})
