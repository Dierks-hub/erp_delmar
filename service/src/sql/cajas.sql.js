const findAll = `
  SELECT c.id,
         c.nombre,
         c.categoria_id,
         pa.nombre AS categoria_nombre,
         c.descripcion,
         c.activo,
         c.created_at
    FROM caja c
    LEFT JOIN parametro pa ON pa.id = c.categoria_id
   WHERE c.activo = true
   ORDER BY c.nombre
`

const findById = `
  SELECT c.id,
         c.nombre,
         c.categoria_id,
         pa.nombre AS categoria_nombre,
         c.descripcion,
         c.activo,
         c.created_at
    FROM caja c
    LEFT JOIN parametro pa ON pa.id = c.categoria_id
   WHERE c.id = $1
     AND c.activo = true
`

const insert = `
  WITH nueva AS (
    INSERT INTO caja (nombre, categoria_id, descripcion)
    VALUES ($1, $2, $3)
    RETURNING id, nombre, categoria_id, descripcion, activo, created_at
  )
  SELECT nueva.*, pa.nombre AS categoria_nombre
    FROM nueva
    LEFT JOIN parametro pa ON pa.id = nueva.categoria_id
`

const update = `
  WITH actualizada AS (
    UPDATE caja
       SET nombre = $2,
           categoria_id = $3,
           descripcion = $4
     WHERE id = $1
       AND activo = true
    RETURNING id, nombre, categoria_id, descripcion, activo, created_at
  )
  SELECT actualizada.*, pa.nombre AS categoria_nombre
    FROM actualizada
    LEFT JOIN parametro pa ON pa.id = actualizada.categoria_id
`

// Baja lógica: la caja deja de listarse pero no se borra ninguna fila. Los
// insumos siguen apuntando a ella, por eso antes hay que verificar que no tenga.
const softDelete = `
  UPDATE caja
     SET activo = false
   WHERE id = $1
     AND activo = true
  RETURNING id
`

// Sólo los insumos vigentes bloquean la baja: los ya eliminados no se ven en
// ninguna parte y no dejarían nada huérfano a la vista.
const countInsumos = `
  SELECT count(*)::int AS total
    FROM producto
   WHERE caja_id = $1
     AND activo = true
`

const findCategoriaByNombre = `
  SELECT pa.id
    FROM parametro pa
    JOIN tipo_parametro tp ON tp.id = pa.tipo_parametro_id
   WHERE tp.codigo = 'CATEGORIA_PRODUCTO'
     AND lower(pa.nombre) = lower($1)
   LIMIT 1
`

const insertCategoria = `
  INSERT INTO parametro (tipo_parametro_id, codigo, nombre)
  SELECT tp.id, $1, $2
    FROM tipo_parametro tp
   WHERE tp.codigo = 'CATEGORIA_PRODUCTO'
  RETURNING id
`

module.exports = {
  findAll,
  findById,
  insert,
  update,
  softDelete,
  countInsumos,
  findCategoriaByNombre,
  insertCategoria,
}
