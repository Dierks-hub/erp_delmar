// Columnas y joins que comparten las tres consultas de lectura.
const select = `
  SELECT p.id,
         p.caja_id,
         p.marca_id,
         m.nombre AS marca_nombre,
         p.nombre,
         p.contenido_neto,
         p.unidad_medida_id,
         um.nombre AS unidad_medida_nombre,
         p.ultimo_costo,
         p.stock_actual,
         -- Lo comprometido por pedidos PENDIENTE y lo que queda libre. En
         -- ENVASES, igual que stock_actual. stock_disponible puede ser
         -- negativo: significa que hay pedidos tomados que no alcanzan a
         -- producirse con lo que hay en bodega.
         COALESCE(sr.stock_reservado, 0)                   AS stock_reservado,
         p.stock_actual - COALESCE(sr.stock_reservado, 0)  AS stock_disponible,
         p.stock_minimo,
         p.activo,
         p.created_at,
         p.updated_at
    FROM producto p
    LEFT JOIN marca m ON m.id = p.marca_id
    LEFT JOIN parametro um ON um.id = p.unidad_medida_id
    LEFT JOIN v_stock_reservado sr ON sr.producto_id = p.id
`

const findAll = `
  ${select}
   WHERE p.activo = true
   ORDER BY p.nombre
`

const findById = `
  ${select}
   WHERE p.id = $1
     AND p.activo = true
`

const findByCaja = `
  ${select}
   WHERE p.activo = true
     AND p.caja_id = $1
   ORDER BY p.nombre
`

const insert = `
  WITH nuevo AS (
    INSERT INTO producto (
      caja_id, marca_id, nombre, contenido_neto, unidad_medida_id, stock_actual, stock_minimo
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    RETURNING id,
              caja_id,
              marca_id,
              nombre,
              contenido_neto,
              unidad_medida_id,
              ultimo_costo,
              stock_actual,
              stock_minimo,
              activo,
              created_at,
              updated_at
  )
  SELECT nuevo.*, m.nombre AS marca_nombre, um.nombre AS unidad_medida_nombre
    FROM nuevo
    LEFT JOIN marca m ON m.id = nuevo.marca_id
    LEFT JOIN parametro um ON um.id = nuevo.unidad_medida_id
`

const update = `
  WITH actualizado AS (
    UPDATE producto
       SET caja_id = $2,
           marca_id = $3,
           nombre = $4,
           contenido_neto = $5,
           unidad_medida_id = $6,
           stock_actual = $7,
           stock_minimo = $8
     WHERE id = $1
       AND activo = true
    RETURNING id,
              caja_id,
              marca_id,
              nombre,
              contenido_neto,
              unidad_medida_id,
              ultimo_costo,
              stock_actual,
              stock_minimo,
              activo,
              created_at,
              updated_at
  )
  SELECT actualizado.*, m.nombre AS marca_nombre, um.nombre AS unidad_medida_nombre
    FROM actualizado
    LEFT JOIN marca m ON m.id = actualizado.marca_id
    LEFT JOIN parametro um ON um.id = actualizado.unidad_medida_id
`

// Insumos que no se pueden mover porque la caja destino ya tiene uno con la
// misma marca y presentación (choca con uq_producto_variante_activo).
// El indice es parcial (WHERE activo), asi que un insumo dado de baja ya no
// ocupa la combinación: por eso el EXISTS filtra por activo igual que él.
// IS NOT DISTINCT FROM replica el NULLS NOT DISTINCT, para que dos insumos sin
// marca también choquen.
const findConflictosDeCaja = `
  SELECT p.id,
         p.nombre,
         m.nombre AS marca_nombre,
         p.contenido_neto,
         um.nombre AS unidad_medida_nombre
    FROM producto p
    LEFT JOIN marca m ON m.id = p.marca_id
    LEFT JOIN parametro um ON um.id = p.unidad_medida_id
   WHERE p.id = ANY($1::bigint[])
     AND p.activo = true
     AND EXISTS (
           SELECT 1
             FROM producto destino
            WHERE destino.caja_id = $2
              AND destino.activo = true
              AND destino.id <> p.id
              AND destino.marca_id IS NOT DISTINCT FROM p.marca_id
              AND destino.contenido_neto = p.contenido_neto
              AND destino.unidad_medida_id = p.unidad_medida_id
         )
`

const moverDeCaja = `
  UPDATE producto
     SET caja_id = $2
   WHERE id = ANY($1::bigint[])
     AND activo = true
  RETURNING id
`

const softDelete = `
  UPDATE producto
     SET activo = false
   WHERE id = $1
     AND activo = true
  RETURNING id
`

const findMarcaByNombre = `
  SELECT id
    FROM marca
   WHERE lower(nombre) = lower($1)
   LIMIT 1
`

const insertMarca = `
  INSERT INTO marca (nombre)
  VALUES ($1)
  RETURNING id
`

const findUnidadMedidaByNombre = `
  SELECT pa.id
    FROM parametro pa
    JOIN tipo_parametro tp ON tp.id = pa.tipo_parametro_id
   WHERE tp.codigo = 'UNIDAD_MEDIDA'
     AND lower(pa.nombre) = lower($1)
   LIMIT 1
`

const insertUnidadMedida = `
  INSERT INTO parametro (tipo_parametro_id, codigo, nombre)
  SELECT tp.id, $1, $2
    FROM tipo_parametro tp
   WHERE tp.codigo = 'UNIDAD_MEDIDA'
  RETURNING id
`

module.exports = {
  findAll,
  findById,
  findByCaja,
  findConflictosDeCaja,
  moverDeCaja,
  insert,
  update,
  softDelete,
  findMarcaByNombre,
  insertMarca,
  findUnidadMedidaByNombre,
  insertUnidadMedida,
}
