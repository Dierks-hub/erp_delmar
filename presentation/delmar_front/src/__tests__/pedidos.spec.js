import { describe, it, expect } from 'vitest'

import { severidadEstado, colorEstado, estadoPago } from '@/utils/pedidos'

describe('severidadEstado', () => {
  it('mapea los estados del catálogo', () => {
    expect(severidadEstado('PENDIENTE')).toBe('warn')
    expect(severidadEstado('ENTREGADO')).toBe('success')
    expect(severidadEstado('ANULADO')).toBe('danger')
  })

  // Si mañana se agrega un estado al catálogo, la pantalla no debe quedar en
  // blanco por eso.
  it('cae en un neutro con un código desconocido', () => {
    expect(severidadEstado('NUEVO_ESTADO')).toBe('secondary')
    expect(severidadEstado(undefined)).toBe('secondary')
  })
})

describe('colorEstado', () => {
  it('mapea los estados de entrega', () => {
    expect(colorEstado('PENDIENTE')).toBe('orange')
    expect(colorEstado('ENTREGADO')).toBe('green')
    expect(colorEstado('ANULADO')).toBe('red')
  })

  it('cae en gris con un código desconocido', () => {
    expect(colorEstado('OTRO')).toBe('gray')
  })
})

describe('estadoPago', () => {
  it('sin abono está sin pagar', () => {
    expect(estadoPago({ total: 10000, monto_abonado: 0 })).toMatchObject({
      codigo: 'SIN_PAGAR',
      abonado: 0,
      saldo: 10000,
    })
  })

  it('con abono parcial queda abonado y con saldo', () => {
    expect(estadoPago({ total: 10000, monto_abonado: 3000 })).toMatchObject({
      codigo: 'ABONADO',
      abonado: 3000,
      saldo: 7000,
    })
  })

  it('al cubrir el total queda pagado', () => {
    expect(estadoPago({ total: 10000, monto_abonado: 10000 })).toMatchObject({
      codigo: 'PAGADO',
      saldo: 0,
    })
  })

  it('un abono mayor al total no genera saldo negativo', () => {
    expect(estadoPago({ total: 10000, monto_abonado: 12000 })).toMatchObject({
      codigo: 'PAGADO',
      saldo: 0,
    })
  })

  it('lee los montos que llegan como string desde la API', () => {
    expect(estadoPago({ total: '10000.00', monto_abonado: '5000.00' })).toMatchObject({
      codigo: 'ABONADO',
      saldo: 5000,
    })
  })

  // Lo llama la lista de pedidos mientras el detalle todavía no cargó.
  it('no explota sin pedido', () => {
    expect(estadoPago(undefined)).toMatchObject({ codigo: 'SIN_PAGAR', abonado: 0, saldo: 0 })
  })
})