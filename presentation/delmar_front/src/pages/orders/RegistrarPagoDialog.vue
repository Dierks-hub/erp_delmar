<script setup>
import { computed, ref, watch } from 'vue'
import { push } from 'notivue'

import { usePedidosStore } from '@/stores/pedidos'
import { formatCurrency } from '@/utils/general'
import { estadoPago } from '@/utils/pedidos'
import { useAppConfirm } from '@/composables/useConfirmDialog'

const visible = defineModel('visible', { type: Boolean, default: false })
const props = defineProps({
  pedido: {
    type: Object,
    required: true,
  },
})

const pedidosStore = usePedidosStore()
const confirm = useAppConfirm()

const pago = computed(() => estadoPago(props.pedido))
const total = computed(() => Number(props.pedido.total) || 0)

// El campo es el total abonado y no "lo que paga hoy": el segundo abono no
// obliga a sumar de cabeza y un monto mal tipeado se arregla escribiendo el
// correcto.
const montoAbonado = ref(0)

watch(visible, (isVisible) => {
  if (!isVisible) return
  montoAbonado.value = pago.value.saldo > 0 ? total.value : pago.value.abonado
})

const saldoResultante = computed(() => Math.max(total.value - (Number(montoAbonado.value) || 0), 0))

async function guardar() {
  try {
    await pedidosStore.registrarPago(props.pedido.id, Number(montoAbonado.value) || 0)
    visible.value = false
    push.success('Pago registrado.')
  } catch (e) {
    confirm.avisarError(e, 'No se pudo registrar el pago.')
  }
}
</script>

<template>
  <Dialog v-model:visible="visible" modal header="Registrar pago" class="w-[95vw] max-w-sm">
    <div class="flex flex-col gap-3">
      <p class="text-sm text-tinta-suave">
        Total {{ formatCurrency(total) }}
        <template v-if="pago.abonado > 0"> · lleva abonados {{ formatCurrency(pago.abonado) }}</template>
      </p>

      <div class="flex flex-col gap-1">
        <label class="text-sm font-medium" for="monto_abonado">Total abonado por el cliente</label>
        <InputNumber id="monto_abonado" v-model="montoAbonado" mode="currency" currency="CLP" locale="es-CL" :min="0" :max="total" fluid />
      </div>

      <p class="text-sm text-tinta-suave">
        <template v-if="saldoResultante > 0">Queda un saldo de {{ formatCurrency(saldoResultante) }}</template>
        <template v-else>El pedido queda pagado por completo</template>
      </p>

      <div class="flex justify-end gap-2">
        <Button label="Cancelar" severity="secondary" outlined rounded type="button" @click="visible = false" />
        <Button label="Registrar" rounded type="button" :loading="pedidosStore.registrandoPago" @click="guardar" />
      </div>
    </div>
  </Dialog>
</template>
