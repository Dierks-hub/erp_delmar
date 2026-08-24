import { describe, it, expect } from 'vitest'

import { validarTipo, validarPeso, pesoMaximoMB } from '@/utils/imagenes'

const archivo = (type, size = 1024) => ({ name: 'foto.jpg', type, size })

describe('validarTipo', () => {
  it('acepta los tres formatos de foto', () => {
    expect(validarTipo(archivo('image/jpeg'))).toBeNull()
    expect(validarTipo(archivo('image/png'))).toBeNull()
    expect(validarTipo(archivo('image/webp'))).toBeNull()
  })

  // El SVG queda fuera a propósito: puede traer scripts adentro.
  it('rechaza el SVG y lo que no sea imagen', () => {
    expect(validarTipo(archivo('image/svg+xml'))).toMatch(/JPG, PNG o WebP/)
    expect(validarTipo(archivo('application/pdf'))).toMatch(/JPG, PNG o WebP/)
  })

  it('avisa cuando no hay archivo', () => {
    expect(validarTipo(null)).toBe('No se seleccionó ningún archivo')
  })
})

describe('validarPeso', () => {
  const mb = (n) => n * 1024 * 1024

  it('acepta lo que está bajo el máximo', () => {
    expect(validarPeso(archivo('image/jpeg', mb(4)))).toBeNull()
    expect(validarPeso(archivo('image/jpeg', mb(pesoMaximoMB)))).toBeNull()
  })

  it('rechaza pasado el máximo y dice cuánto pesa', () => {
    const mensaje = validarPeso(archivo('image/jpeg', mb(6)))
    expect(mensaje).toMatch(/6\.0 MB/)
    expect(mensaje).toMatch(new RegExp(`${pesoMaximoMB} MB`))
  })
})