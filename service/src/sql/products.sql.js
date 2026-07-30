const findAll = `
  SELECT id,
         caja_id,
         marca_id,
         nombre,
         sku,
         codigo_barras,
         contenido_neto,
         unidad_medida_id,
         precio_venta,
         costo,
         stock_actual,
         stock_minimo,
         activo,
         created_at,
         updated_at
    FROM producto
   WHERE activo = true
   ORDER BY nombre
`

module.exports = { findAll }
