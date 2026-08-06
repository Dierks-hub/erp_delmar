import { defineStore } from 'pinia'
import { ref } from 'vue'

import { publicApi } from '@/api/publicApi'

export const useProductsStore = defineStore('products', () => {
  const products = ref([])
  const loading = ref(false)
  const error = ref(null)

  // Insumos de una caja puntual (vista de detalle). Va en su propia lista para
  // no pisar `products`, que es lo que muestra el listado general.
  const cajaProducts = ref([])
  const cajaProductsId = ref(null)
  const loadingCajaProducts = ref(false)
  const cajaProductsError = ref(null)

  const creating = ref(false)
  const updating = ref(false)
  const deleting = ref(false)

  async function fetchProducts() {
    loading.value = true
    error.value = null
    try {
      const { data } = await publicApi.get('/products')
      products.value = data
    } catch (e) {
      error.value = e
    } finally {
      loading.value = false
    }
  }

  async function fetchProductsByCaja(cajaId) {
    // Al cambiar de caja se limpia primero: mostrar los insumos de la caja
    // anterior mientras carga la nueva sería peor que mostrar el loader.
    if (String(cajaProductsId.value) !== String(cajaId)) {
      cajaProducts.value = []
      cajaProductsId.value = cajaId
    }

    loadingCajaProducts.value = true
    cajaProductsError.value = null
    try {
      const { data } = await publicApi.get('/products', { params: { caja_id: cajaId } })
      cajaProducts.value = data
    } catch (e) {
      cajaProductsError.value = e
    } finally {
      loadingCajaProducts.value = false
    }
  }

  // La lista de la caja abierta se vuelve a pedir después de cada cambio. Es
  // más simple y confiable que deducir a mano si el insumo entró o salió de esa
  // caja (al editar se le puede cambiar la caja desde el mismo formulario).
  async function refrescarCajaAbierta() {
    if (cajaProductsId.value != null) await fetchProductsByCaja(cajaProductsId.value)
  }

  async function createProduct(payload) {
    creating.value = true
    try {
      const { data } = await publicApi.post('/products', payload)
      products.value.push(data)
      await refrescarCajaAbierta()
      return data
    } finally {
      creating.value = false
    }
  }

  async function updateProduct(id, payload) {
    updating.value = true
    try {
      const { data } = await publicApi.put(`/products/${id}`, payload)
      const index = products.value.findIndex((product) => product.id === data.id)
      if (index !== -1) products.value[index] = data
      await refrescarCajaAbierta()
      return data
    } finally {
      updating.value = false
    }
  }

  async function deleteProduct(id) {
    deleting.value = true
    try {
      await publicApi.delete(`/products/${id}`)
      products.value = products.value.filter((product) => product.id !== id)
      await refrescarCajaAbierta()
    } finally {
      deleting.value = false
    }
  }

  return {
    products,
    loading,
    error,
    fetchProducts,
    cajaProducts,
    loadingCajaProducts,
    cajaProductsError,
    fetchProductsByCaja,
    creating,
    createProduct,
    updating,
    updateProduct,
    deleting,
    deleteProduct,
  }
})
