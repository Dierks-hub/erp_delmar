// Catalogo generico: todos los parametros de un tipo (ESTADO_PEDIDO, MEDIO_PAGO,
// CANAL_VENTA, etc.). Evita crear un router por cada catalogo nuevo.
const findByTipo = `
  SELECT pa.id,
         pa.codigo,
         pa.nombre,
         pa.orden
    FROM parametro pa
    JOIN tipo_parametro tp ON tp.id = pa.tipo_parametro_id
   WHERE tp.codigo = $1
     AND pa.activo = true
   ORDER BY pa.orden, pa.nombre
`

const findTipoByCodigo = `
  SELECT id FROM tipo_parametro WHERE codigo = $1
`

module.exports = { findByTipo, findTipoByCodigo }
