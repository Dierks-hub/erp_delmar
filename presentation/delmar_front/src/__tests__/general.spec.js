import { describe, it, expect } from 'vitest'

import {
  formatCurrency,
  formatNumber,
  formatDate,
  formatDateShort,
  pluralizar,
  limpiarTexto,
  capitalizar,
  textoONull,
} from '@/utils/general'

// Los formatos de Intl cambian de una versión de ICU a otra, así que se afirma
// la regla del negocio (sin decimales, patrón de fecha) y no el string exacto.
describe('formatCurrency', () => {
  it('no muestra decimales: el peso chileno no los usa', () => {
    expect(formatCurrency(1234.56)).not.toMatch(/,\d/)
  })

  it('trata lo no numérico como 0 en vez de mostrar NaN', () => {
    expect(formatCurrency(null)).toBe(formatCurrency(0))
    expect(formatCurrency('abc')).toBe(formatCurrency(0))
    expect(formatCurrency(undefined)).not.toMatch(/NaN/)
  })

  it('lee los montos que llegan como string desde la API', () => {
    expect(formatCurrency('15000.00')).toBe(formatCurrency(15000))
  })
})

describe('formatNumber', () => {
  it('trata lo no numérico como 0', () => {
    expect(formatNumber(undefined)).toBe(formatNumber(0))
    expect(formatNumber('abc')).not.toMatch(/NaN/)
  })
})

describe('formatDate', () => {
  it('devuelve vacío sin fecha, para no imprimir "Invalid Date"', () => {
    expect(formatDate(null)).toBe('')
    expect(formatDate('')).toBe('')
    expect(formatDate(undefined)).toBe('')
  })

  it('usa el formato día-mes-año', () => {
    // Fecha local: construida con new Date(año, mes, día) no depende de la
    // zona horaria del equipo que corra los tests.
    expect(formatDate(new Date(2026, 7, 5))).toBe('05-08-2026')
  })
})

describe('formatDateShort', () => {
  it('devuelve vacío sin fecha', () => {
    expect(formatDateShort(null)).toBe('')
  })

  it('omite el año', () => {
    expect(formatDateShort(new Date(2026, 7, 5))).not.toMatch(/2026/)
    expect(formatDateShort(new Date(2026, 7, 5))).toMatch(/05/)
  })
})

describe('pluralizar', () => {
  it('deja el singular con cantidad 1', () => {
    expect(pluralizar('Gramo', 1)).toBe('Gramo')
    expect(pluralizar('Unidad', '1')).toBe('Unidad')
  })

  it('agrega s tras vocal y es tras consonante', () => {
    expect(pluralizar('Gramo', 2)).toBe('Gramos')
    expect(pluralizar('Unidad', 3)).toBe('Unidades')
  })

  it('devuelve vacío sin nombre de unidad', () => {
    expect(pluralizar('', 2)).toBe('')
    expect(pluralizar(null, 2)).toBe('')
  })
})

describe('limpiarTexto', () => {
  it('recorta los extremos y colapsa los espacios del medio', () => {
    expect(limpiarTexto('  harina   sin   polvos  ')).toBe('harina sin polvos')
  })

  it('devuelve vacío si no es texto', () => {
    expect(limpiarTexto(null)).toBe('')
    expect(limpiarTexto(42)).toBe('')
  })
})

describe('capitalizar', () => {
  it('deja la primera en mayúscula y limpia el resto', () => {
    expect(capitalizar('  colun ')).toBe('Colun')
  })

  it('no toca el resto del nombre', () => {
    expect(capitalizar('la SERENA')).toBe('La SERENA')
  })

  it('devuelve vacío con texto en blanco', () => {
    expect(capitalizar('   ')).toBe('')
  })
})

describe('textoONull', () => {
  it('convierte el campo vacío en null, que es lo que guarda la BD', () => {
    expect(textoONull('   ')).toBeNull()
    expect(textoONull('')).toBeNull()
  })

  it('devuelve el texto limpio cuando hay contenido', () => {
    expect(textoONull('  9 1234 5678 ')).toBe('9 1234 5678')
  })
})