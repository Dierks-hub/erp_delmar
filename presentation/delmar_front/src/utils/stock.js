import { pluralizar } from '@/utils/general'

// stock_minimo = 0 significa "no avisar": sin esa condición todo insumo recién
// creado (stock 0, mínimo 0) cumpliría 0 <= 0 y saldría en alerta.
export function isLowStock(insumo) {
  return Number(insumo.stock_minimo) > 0 && Number(insumo.stock_actual) <= Number(insumo.stock_minimo)
}

// stock_actual está en ENVASES y contenido_neto en la unidad del insumo (ver
// BD.md), así que el total de una familia es Σ(envases × contenido). Sólo tiene
// sentido si todas las variantes comparten unidad: 10 envases de 250 g y 5 de
// 1 kg no se pueden sumar sin convertir. Devuelve null cuando no se puede.
export function stockConsolidado(insumos) {
  if (!insumos.length) return null

  const unidades = new Set(insumos.map((insumo) => insumo.unidad_medida_id))
  if (unidades.size > 1) return null

  return {
    cantidad: insumos.reduce(
      (total, insumo) => total + Number(insumo.stock_actual) * Number(insumo.contenido_neto),
      0,
    ),
    unidad: insumos[0].unidad_medida_nombre,
  }
}

/* --- Etiquetas de la card de insumo --- */

// Nombrar la unidad es la única forma de que "10" no se confunda con 10 gramos.
export function stockLabel(insumo) {
  const cantidad = Number(insumo.stock_actual)
  return `${cantidad} ${cantidad === 1 ? 'envase' : 'envases'}`
}

export function contenidoLabel(insumo) {
  const unidad = pluralizar(insumo.unidad_medida_nombre, insumo.contenido_neto)
  return `${insumo.contenido_neto} ${unidad.toLowerCase()}`
}
