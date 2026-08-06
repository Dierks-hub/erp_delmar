const findAll = `
  SELECT pa.id,
         pa.codigo,
         pa.nombre
    FROM parametro pa
    JOIN tipo_parametro tp ON tp.id = pa.tipo_parametro_id
   WHERE tp.codigo = 'CATEGORIA_PRODUCTO'
     AND pa.activo = true
   ORDER BY pa.orden, pa.nombre
`

module.exports = { findAll }
