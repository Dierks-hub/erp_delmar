const selectCompra = `
  SELECT c.id,
         c.proveedor_id,
         pr.nombre  AS proveedor_nombre,
         c.estado_id,
         est.codigo AS estado_codigo,
         est.nombre AS estado_nombre,
         c.fecha_compra,
         c.total,
         c.notas,
         c.created_at,
         c.updated_at
    FROM compra c
    JOIN proveedor pr  ON pr.id  = c.proveedor_id
    LEFT JOIN parametro est ON est.id = c.estado_id
`

const findAll = `${selectCompra} ORDER BY c.fecha_compra DESC`

const findById = `${selectCompra} WHERE c.id = $1`

const findDetallesByCompra = `
  SELECT cd.id,
         cd.producto_id,
         p.nombre   AS producto_nombre,
         m.nombre   AS marca_nombre,
         um.nombre  AS unidad_medida_nombre,
         p.contenido_neto,
         cd.cantidad,
         cd.costo_unitario,
         cd.subtotal
    FROM compra_detalle cd
    JOIN producto p ON p.id = cd.producto_id
    LEFT JOIN marca m     ON m.id  = p.marca_id
    LEFT JOIN parametro um ON um.id = p.unidad_medida_id
   WHERE cd.compra_id = $1
   ORDER BY cd.id
`

// RECIBIDA por defecto: el flujo real es cargar la compra al volver con las
// cosas. Una compra encargada y todavia no recibida se marcaria PENDIENTE, y
// ahi habria que no generar el movimiento de stock hasta que llegue.
const insert = `
  INSERT INTO compra (proveedor_id, estado_id, fecha_compra, notas, registrado_por)
  VALUES ($1,
          COALESCE($2::bigint, fn_parametro_id('ESTADO_COMPRA', 'RECIBIDA')),
          COALESCE($3::timestamptz, now()),
          $4, $5)
  RETURNING id
`

const insertDetalle = `
  INSERT INTO compra_detalle (compra_id, producto_id, cantidad, costo_unitario)
  VALUES ($1, $2, $3, $4)
  RETURNING id
`

// El stock no se escribe a mano en ningun lado: este movimiento lo mueve por
// trigger, y de paso deja el costo del envase como ultimo_costo del insumo.
const insertMovimientoEntrada = `
  INSERT INTO movimiento_stock (producto_id, tipo_movimiento_id, cantidad, costo_unitario,
                                compra_detalle_id, usuario_id)
  VALUES ($1, fn_parametro_id('TIPO_MOVIMIENTO', 'ENTRADA_COMPRA'), $2, $3, $4, $5)
  RETURNING id
`

const update = `
  UPDATE compra
     SET proveedor_id = $2,
         fecha_compra = COALESCE($3::timestamptz, fecha_compra),
         notas        = $4,
         modificado_por = $5
   WHERE id = $1
     AND estado_id <> fn_parametro_id('ESTADO_COMPRA', 'ANULADA')
  RETURNING id
`

// Deshace la entrada de una linea al corregir la compra. Va como AJUSTE y no
// como entrada negativa para que se lea por lo que es, y sin costo_unitario
// porque el trigger solo toca ultimo_costo en entradas: una correccion no
// deberia cambiar el costo de referencia del insumo.
const insertMovimientoCorreccion = `
  INSERT INTO movimiento_stock (producto_id, tipo_movimiento_id, cantidad,
                                compra_detalle_id, usuario_id, observacion)
  VALUES ($1, fn_parametro_id('TIPO_MOVIMIENTO', 'AJUSTE'), $2, $3, $4, $5)
  RETURNING id
`

// Los movimientos de esas lineas sobreviven: la FK quedo en ON DELETE SET NULL
// (migracion 006), asi que pierden el puntero pero no el registro.
const deleteDetallesByCompra = `
  DELETE FROM compra_detalle WHERE compra_id = $1
`

// El trigger de movimiento_stock deja como ultimo_costo el del movimiento mas
// reciente, y al corregir una compra vieja ese movimiento se genera hoy: el
// precio antiguo terminaba pisando al de una compra posterior. Aca se decide por
// FECHA DE COMPRA, que es lo que el dato quiere decir.
//
// Subconsulta y no UPDATE ... FROM porque si al insumo no le queda ninguna
// compra, corresponde dejarlo en NULL: no hay costo conocido.
const recalcularUltimoCosto = `
  UPDATE producto p
     SET ultimo_costo = (
           SELECT cd.costo_unitario
             FROM compra_detalle cd
             JOIN compra c ON c.id = cd.compra_id
            WHERE cd.producto_id = p.id
              AND c.estado_id <> fn_parametro_id('ESTADO_COMPRA', 'ANULADA')
            ORDER BY c.fecha_compra DESC, cd.id DESC
            LIMIT 1
         )
   WHERE p.id = ANY($1::bigint[])
`

const findEstadoCodigo = `
  SELECT est.codigo
    FROM compra c
    JOIN parametro est ON est.id = c.estado_id
   WHERE c.id = $1
`

const recalcularTotal = `
  UPDATE compra
     SET total = COALESCE((SELECT sum(cd.subtotal)
                             FROM compra_detalle cd
                            WHERE cd.compra_id = compra.id), 0)
   WHERE id = $1
  RETURNING id
`

module.exports = {
  findAll,
  findById,
  findDetallesByCompra,
  insert,
  insertDetalle,
  insertMovimientoEntrada,
  update,
  insertMovimientoCorreccion,
  deleteDetallesByCompra,
  recalcularUltimoCosto,
  findEstadoCodigo,
  recalcularTotal,
}