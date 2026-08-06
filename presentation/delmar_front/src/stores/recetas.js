import { defineStore } from 'pinia'
import { ref } from 'vue'

import { publicApi } from '@/api/publicApi'

export const useRecetasStore = defineStore('recetas', () => {
  const recetas = ref([])
  const loading = ref(false)
  const error = ref(null)

  const creating = ref(false)
  const updating = ref(false)
  const deleting = ref(false)
  const uploadingFoto = ref(false)

  const currentReceta = ref(null)
  const currentRecetaId = ref(null)
  const loadingCurrentReceta = ref(false)
  const currentRecetaError = ref(null)

  async function fetchRecetas() {
    loading.value = true
    error.value = null
    try {
      const { data } = await publicApi.get('/recetas')
      recetas.value = data
    } catch (e) {
      error.value = e
    } finally {
      loading.value = false
    }
  }

  async function fetchRecetaById(id) {
    const { data } = await publicApi.get(`/recetas/${id}`)
    return data
  }

  async function fetchCurrentReceta(id) {
    // Al cambiar de receta se limpia primero: los datos de la anterior no están
    // desactualizados, están mal.
    if (String(currentRecetaId.value) !== String(id)) {
      currentReceta.value = null
      currentRecetaId.value = id
    }

    loadingCurrentReceta.value = true
    currentRecetaError.value = null
    try {
      currentReceta.value = await fetchRecetaById(id)
    } catch (e) {
      currentRecetaError.value = e
    } finally {
      loadingCurrentReceta.value = false
    }
  }

  async function createReceta(payload) {
    creating.value = true
    try {
      const { data } = await publicApi.post('/recetas', payload)
      recetas.value.push(data)
      return data
    } finally {
      creating.value = false
    }
  }

  async function updateReceta(id, payload) {
    updating.value = true
    try {
      const { data } = await publicApi.put(`/recetas/${id}`, payload)
      const index = recetas.value.findIndex((receta) => receta.id === data.id)
      if (index !== -1) recetas.value[index] = data
      if (currentReceta.value?.id === data.id) {
        currentReceta.value = { ...currentReceta.value, ...data }
      }
      return data
    } finally {
      updating.value = false
    }
  }

  async function deleteReceta(id) {
    deleting.value = true
    try {
      await publicApi.delete(`/recetas/${id}`)
      recetas.value = recetas.value.filter((receta) => receta.id !== id)

      // Los dos se limpian juntos: si quedara el id, un fetch posterior de esa
      // misma receta creería que ya está cargada y no limpiaría nada.
      if (String(currentReceta.value?.id) === String(id)) {
        currentReceta.value = null
        currentRecetaId.value = null
      }
    } finally {
      deleting.value = false
    }
  }

  async function uploadFoto(id, file) {
    uploadingFoto.value = true
    try {
      const formData = new FormData()
      formData.append('foto', file)
      const { data } = await publicApi.post(`/recetas/${id}/foto`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })

      const index = recetas.value.findIndex((receta) => receta.id === data.id)
      if (index !== -1) recetas.value[index] = { ...recetas.value[index], foto: data.foto }
      if (currentReceta.value?.id === data.id) {
        currentReceta.value = { ...currentReceta.value, foto: data.foto }
      }
      return data
    } finally {
      uploadingFoto.value = false
    }
  }

  return {
    recetas,
    loading,
    error,
    fetchRecetas,
    fetchRecetaById,
    currentReceta,
    loadingCurrentReceta,
    currentRecetaError,
    fetchCurrentReceta,
    creating,
    createReceta,
    updating,
    updateReceta,
    deleting,
    deleteReceta,
    uploadingFoto,
    uploadFoto,
  }
})
