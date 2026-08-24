import { describe, it, expect } from 'vitest'

import {
  isLowStock,
  stockConsolidado,
  stockLabel,
  hayReserva,
  disponible,
  disponibleLabel,
  reservaLabel,
} from '@/utils/stock'

// La API manda los numéricos de Postgres como string en varios campos, así que
// los casos usan strings a propósito donde puede pasar.
const insumo = (extra = {}) => ({
  nombre: 'Harina',
  stock_actual: 10,
  stock_minimo: 0,
  stock_reservado: null,
  stock_disponible: 10,
  contenido_neto: 1,
  unidad_medida_id: 1,
  unidad_medida_nombre: 'Kilo',
  ...extra,
})

describe('isLowStock', () => {
  it('no alerta cuando el mínimo es 0, aunque no quede stock', () => {
    expect(isLowStock(insumo({ stock_actual: 0, stock_minimo: 0 }))).toBe(false)
  })

  it('alerta al llegar al mínimo, no sólo al bajarlo', () => {
    expect(isLowStock(insumo({ stock_actual: 5, stock_minimo: 5 }))).toBe(true)
    expect(isLowStock(insumo({ stock_actual: 4, stock_minimo: 5 }))).toBe(true)
    expect(isLowStock(insumo({ stock_actual: 6, stock_minimo: 5 }))).toBe(false)
  })

  it('compara como números y no como texto', () => {
    // '10' < '5' si se comparan como strings.
    expect(isLowStock(insumo({ stock_actual: '10', stock_minimo: '5' }))).toBe(false)
  })
})

describe('stockConsolidado', () => {
  it('devuelve null sin insumos', () => {
    expect(stockConsolidado([])).toBeNull()
  })

  it('devuelve null si las variantes no comparten unidad', () => {
    const mezcla = [
      insumo({ unidad_medida_id: 1, unidad_medida_nombre: 'Gramo' }),
      insumo({ unidad_medida_id: 2, unidad_medida_nombre: 'Unidad' }),
    ]
    expect(stockConsolidado(mezcla)).toBeNull()
  })

  it('suma envases por contenido cuando la unidad es la misma', () => {
    const variantes = [
      insumo({ stock_actual: 10, contenido_neto: 250, unidad_medida_nombre: 'Gramo' }),
      insumo({ stock_actual: 4, contenido_neto: 500, unidad_medida_nombre: 'Gramo' }),
    ]
    expect(stockConsolidado(variantes)).toEqual({ cantidad: 4500, unidad: 'Gramo' })
  })
})

describe('stockLabel', () => {
  it('usa el singular sólo con un envase', () => {
    expect(stockLabel(insumo({ stock_actual: 1 }))).toBe('1 envase')
    expect(stockLabel(insumo({ stock_actual: 0 }))).toBe('0 envases')
    expect(stockLabel(insumo({ stock_actual: '12' }))).toBe('12 envases')
  })
})

describe('reservas', () => {
  it('sin pedidos pendientes no hay reserva', () => {
    expect(hayReserva(insumo({ stock_reservado: null }))).toBe(false)
    expect(hayReserva(insumo({ stock_reservado: 0 }))).toBe(false)
  })

  it('detecta la reserva aunque sea fraccionaria', () => {
    expect(hayReserva(insumo({ stock_reservado: 0.25 }))).toBe(true)
  })

  it('el disponible cae al stock físico si el backend no lo manda', () => {
    const sinCampo = insumo()
    delete sinCampo.stock_disponible
    expect(disponible(sinCampo)).toBe(10)
  })

  it('sin reserva la etiqueta es la misma de siempre', () => {
    const sinReserva = insumo({ stock_actual: 15, stock_disponible: 15 })
    expect(disponibleLabel(sinReserva)).toBe(stockLabel(sinReserva))
  })

  it('con reserva la etiqueta habla de lo libre', () => {
    expect(disponibleLabel(insumo({ stock_actual: 15, stock_reservado: 3, stock_disponible: 12 }))).toBe('12 libres')
    expect(disponibleLabel(insumo({ stock_actual: 15, stock_reservado: 14, stock_disponible: 1 }))).toBe('1 libre')
  })

  it('muestra un disponible negativo tal cual: son pedidos que no alcanzan', () => {
    const sobrevendido = insumo({ stock_actual: 2, stock_reservado: 5, stock_disponible: -3 })
    expect(disponible(sobrevendido)).toBe(-3)
    expect(disponibleLabel(sobrevendido)).toBe('-3 libres')
  })

  it('la línea de reserva compara contra el stock físico', () => {
    expect(reservaLabel(insumo({ stock_actual: 15, stock_reservado: 3 }))).toBe('3 reservados de 15')
    expect(reservaLabel(insumo({ stock_actual: 15, stock_reservado: 1 }))).toBe('1 reservado de 15')
  })
})