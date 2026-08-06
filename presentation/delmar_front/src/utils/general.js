// Formateo y limpieza de datos que se repiten en toda la app.
// Todo en es-CL, que es la locale del negocio.

const locale = 'es-CL'

// El peso chileno no usa decimales, así que se truncan siempre.
export function formatCurrency(value) {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0)
}

export function formatNumber(value) {
  return new Intl.NumberFormat(locale).format(Number(value) || 0)
}

// Fecha corta ("05-08-2026") para listados y detalles.
export function formatDate(value) {
  if (!value) return ''
  return new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(value))
}

// Fecha sin año ("05 ago") para cuando el espacio manda.
export function formatDateShort(value) {
  if (!value) return ''
  return new Intl.DateTimeFormat(locale, { day: '2-digit', month: 'short' }).format(new Date(value))
}

// Las unidades llegan en singular desde la BD ("Gramo", "Unidad").
export function pluralizar(nombre, cantidad) {
  if (!nombre) return ''
  if (Number(cantidad) === 1) return nombre
  return /[aeiouáéíóú]$/i.test(nombre) ? `${nombre}s` : `${nombre}es`
}

// Saca espacios sobrantes de los dos extremos y colapsa los del medio.
export function limpiarTexto(value) {
  if (typeof value !== 'string') return ''
  return value.trim().replace(/\s+/g, ' ')
}

// Para nombres que el usuario escribe libre (marcas, categorías): evita que
// convivan "colun" y "Colun " según quién lo cargó primero.
export function capitalizar(value) {
  const texto = limpiarTexto(value)
  if (!texto) return ''
  return texto[0].toUpperCase() + texto.slice(1)
}

// Devuelve null en vez de string vacío, para los campos opcionales que la BD
// guarda como NULL.
export function textoONull(value) {
  return limpiarTexto(value) || null
}
