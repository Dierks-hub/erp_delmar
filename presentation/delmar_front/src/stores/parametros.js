import { defineStore } from 'pinia'
import { ref } from 'vue'

import { publicApi } from '@/api/publicApi'

// Catalogos genericos (ESTADO_PEDIDO, MEDIO_PAGO, CANAL_VENTA...). Se cachean
// por tipo para no volver a pedirlos en cada pantalla.
export const useParametrosStore = defineStore('parametros', () => {
  const porTipo = ref({})
  const loading = ref(false)
  const error = ref(null)

  function get(tipo) {
    return porTipo.value[tipo] ?? []
  }

  async function fetchTipo(tipo, { force = false } = {}) {
    if (!force && porTipo.value[tipo]) return porTipo.value[tipo]

    loading.value = true
    error.value = null
    try {
      const { data } = await publicApi.get(`/parametros/${tipo}`)
      porTipo.value = { ...porTipo.value, [tipo]: data }
      return data
    } catch (e) {
      error.value = e
      return []
    } finally {
      loading.value = false
    }
  }

  return { porTipo, loading, error, get, fetchTipo }
})
