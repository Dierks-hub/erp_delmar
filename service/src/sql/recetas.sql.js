const findAll = `
  SELECT r.id,
         r.nombre,
         r.tipo_receta_id,
         tr.nombre AS tipo_receta_nombre,
         r.porciones,
         r.preparacion,
         r.foto,
         r.precio_venta,
         r.activo,
         r.created_at,
         r.updated_at
    FROM receta r
    LEFT JOIN parametro tr ON tr.id = r.tipo_receta_id
   WHERE r.activo = true
   ORDER BY r.nombre
`

const findById = `
  SELECT r.id,
         r.nombre,
         r.tipo_receta_id,
         tr.nombre AS tipo_receta_nombre,
         r.porciones,
         r.preparacion,
         r.foto,
         r.precio_venta,
         r.activo,
         r.created_at,
         r.updated_at
    FROM receta r
    LEFT JOIN parametro tr ON tr.id = r.tipo_receta_id
   WHERE r.id = $1
     AND r.activo = true
`

const findIngredientesByReceta = `
  SELECT ri.id,
         ri.producto_id,
         p.nombre AS producto_nombre,
         um.nombre AS unidad_medida_nombre,
         ri.cantidad,
         ri.observacion
    FROM receta_ingrediente ri
    JOIN producto p ON p.id = ri.producto_id
    LEFT JOIN parametro um ON um.id = p.unidad_medida_id
   WHERE ri.receta_id = $1
   ORDER BY ri.id
`

const insert = `
  WITH nueva AS (
    INSERT INTO receta (nombre, tipo_receta_id, porciones, preparacion, precio_venta, registrado_por)
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING id,
              nombre,
              tipo_receta_id,
              porciones,
              preparacion,
              foto,
              precio_venta,
              activo,
              created_at,
              updated_at
  )
  SELECT nueva.*, tr.nombre AS tipo_receta_nombre
    FROM nueva
    LEFT JOIN parametro tr ON tr.id = nueva.tipo_receta_id
`

const insertIngrediente = `
  INSERT INTO receta_ingrediente (receta_id, producto_id, cantidad, observacion)
  VALUES ($1, $2, $3, $4)
`

const update = `
  WITH actualizada AS (
    UPDATE receta
       SET nombre = $2,
           tipo_receta_id = $3,
           porciones = $4,
           preparacion = $5,
           precio_venta = $6,
           modificado_por = $7
     WHERE id = $1
       AND activo = true
    RETURNING id,
              nombre,
              tipo_receta_id,
              porciones,
              preparacion,
              foto,
              precio_venta,
              activo,
              created_at,
              updated_at
  )
  SELECT actualizada.*, tr.nombre AS tipo_receta_nombre
    FROM actualizada
    LEFT JOIN parametro tr ON tr.id = actualizada.tipo_receta_id
`

const updateFoto = `
  UPDATE receta
     SET foto = $2
   WHERE id = $1
     AND activo = true
  RETURNING id, foto
`

const deleteIngredientesByReceta = `
  DELETE FROM receta_ingrediente WHERE receta_id = $1
`

const softDelete = `
  UPDATE receta
     SET activo = false
   WHERE id = $1
     AND activo = true
  RETURNING id
`

const findTipoRecetaByNombre = `
  SELECT pa.id
    FROM parametro pa
    JOIN tipo_parametro tp ON tp.id = pa.tipo_parametro_id
   WHERE tp.codigo = 'TIPO_RECETA'
     AND lower(pa.nombre) = lower($1)
   LIMIT 1
`

const insertTipoReceta = `
  INSERT INTO parametro (tipo_parametro_id, codigo, nombre)
  SELECT tp.id, $1, $2
    FROM tipo_parametro tp
   WHERE tp.codigo = 'TIPO_RECETA'
  RETURNING id
`

module.exports = {
  findAll,
  findById,
  findIngredientesByReceta,
  insert,
  insertIngrediente,
  update,
  updateFoto,
  deleteIngredientesByReceta,
  softDelete,
  findTipoRecetaByNombre,
  insertTipoReceta,
}
