const crypto = require('crypto')

/**
 * Arma el `codigo` de una fila de `parametro` a partir del nombre que escribió
 * el usuario: quita tildes, pasa a mayúsculas y reemplaza lo que no sea
 * alfanumérico por guiones bajos.
 *
 * El sufijo aleatorio existe porque `parametro.codigo` es UNIQUE en toda la
 * tabla, no por tipo: sin él, una unidad de medida llamada "Unidad" chocaría
 * con una categoría del mismo nombre.
 */
function slugifyCodigo(nombre) {
  const slug = nombre
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')

  const suffix = crypto.randomUUID().split('-')[0].toUpperCase()
  return `${slug}_${suffix}`
}

module.exports = { slugifyCodigo }
