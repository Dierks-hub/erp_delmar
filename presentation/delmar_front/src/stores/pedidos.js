import { defineStore } from 'pinia'
import { ref } from 'vue'

import { publicApi } from '@/api/publicApi'

export const usePedidosStore = defineStore('pedidos', () => {
  const pedidos = ref([])
  const loading = ref(false)
  const error = ref(null)

  const creating = ref(false)
  const updating = ref(false)
  const cambiandoEstado = ref(false)
  const registrandoPago = ref(false)
  const anulando = ref(false)

  const currentPedido = ref(null)
  const loadingCurrentPedido = ref(false)
  const currentPedidoError = ref(null)

  async function fetchPedidos(clienteId) {
    loading.value = true
    error.value = null
    try {
      const { data } = await publicApi.get('/pedidos', {
        params: clienteId ? { cliente_id: clienteId } : undefined,
      })
      pedidos.value = data
    } catch (e) {
      error.value = e
    } finally {
      loading.value = false
    }
  }

  async function fetchPedidoById(id) {
    const { data } = await publicApi.get(`/pedidos/${id}`)
    return data
  }

  async function fetchCurrentPedido(id) {
    loadingCurrentPedido.value = true
    currentPedidoError.value = null
    try {
      currentPedido.value = await fetchPedidoById(id)
    } catch (e) {
      currentPedidoError.value = e
    } finally {
      loadingCurrentPedido.value = false
    }
  }

  function replaceInList(pedido) {
    const index = pedidos.value.findIndex((p) => p.id === pedido.id)
    if (index !== -1) pedidos.value[index] = { ...pedidos.value[index], ...pedido }
    if (currentPedido.value?.id === pedido.id) {
      currentPedido.value = { ...currentPedido.value, ...pedido }
    }
  }

  async function createPedido(payload) {
    creating.value = true
    try {
      const { data } = await publicApi.post('/pedidos', payload)
      pedidos.value.unshift(data)
      return data
    } finally {
      creating.value = false
    }
  }

  async function updatePedido(id, payload) {
    updating.value = true
    try {
      const { data } = await publicApi.put(`/pedidos/${id}`, payload)
      replaceInList(data)
      return data
    } finally {
      updating.value = false
    }
  }

  // Mueve sólo el estado (PENDIENTE / PAGADO / ENTREGADO). Va por su propio
  // endpoint y no por updatePedido, que reescribe las líneas del pedido.
  async function cambiarEstado(id, codigo) {
    cambiandoEstado.value = true
    try {
      const { data } = await publicApi.patch(`/pedidos/${id}/estado`, { codigo })
      replaceInList(data)
      return data
    } finally {
      cambiandoEstado.value = false
    }
  }

  // `monto` es el total abonado hasta ahora, no un abono suelto: mandar dos
  // veces lo mismo deja el pedido igual en vez de cobrar doble.
  async function registrarPago(id, monto) {
    registrandoPago.value = true
    try {
      const { data } = await publicApi.patch(`/pedidos/${id}/pago`, { monto_abonado: monto })
      replaceInList(data)
      return data
    } finally {
      registrandoPago.value = false
    }
  }

  // Los pedidos no se borran, se anulan: quedan en el historial del cliente.
  async function anularPedido(id) {
    anulando.value = true
    try {
      const { data } = await publicApi.patch(`/pedidos/${id}/anular`)
      replaceInList(data)
      return data
    } finally {
      anulando.value = false
    }
  }

  return {
    pedidos,
    loading,
    error,
    fetchPedidos,
    fetchPedidoById,
    currentPedido,
    loadingCurrentPedido,
    currentPedidoError,
    fetchCurrentPedido,
    creating,
    createPedido,
    updating,
    updatePedido,
    cambiandoEstado,
    cambiarEstado,
    registrandoPago,
    registrarPago,
    anulando,
    anularPedido,
  }
})
