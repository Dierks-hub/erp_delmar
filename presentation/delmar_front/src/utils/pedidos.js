// Los estados vienen del catálogo ESTADO_PEDIDO, así que se mapean por código
// y no por nombre: el nombre lo puede editar el usuario, el código no.
const severidadPorEstado = {
  PENDIENTE: 'warn',
  PAGADO: 'info',
  ENTREGADO: 'success',
  ANULADO: 'danger',
}

export function severidadEstado(codigo) {
  return severidadPorEstado[codigo] ?? 'secondary'
}

// Colores del Badge propio, que tiene su paleta y no las severidades de
// PrimeVue. Naranjo para lo que está a medio camino, verde para lo cerrado y
// rojo para lo que se cayó.
const colorPorEstado = {
  PENDIENTE: 'orange',
  ENTREGADO: 'green',
  ANULADO: 'red',
}

export function colorEstado(codigo) {
  return colorPorEstado[codigo] ?? 'gray'
}
export function estadoPago(pedido) {
  const total = Number(pedido?.total) || 0
  const abonado = Number(pedido?.monto_abonado) || 0

  const saldo = Math.max(total - abonado, 0)
  const base = { abonado, saldo }

  // `severidad` es para los componentes de PrimeVue y `color` para el Badge
  // propio. Conviven mientras queden pantallas con Tag sin migrar.
  if (abonado <= 0) return { ...base, codigo: 'SIN_PAGAR', nombre: 'Sin pagar', severidad: 'danger', color: 'red' }
  if (saldo > 0) return { ...base, codigo: 'ABONADO', nombre: 'Abonado', severidad: 'warn', color: 'orange' }
  return { ...base, codigo: 'PAGADO', nombre: 'Pagado', severidad: 'success', color: 'green' }
}
