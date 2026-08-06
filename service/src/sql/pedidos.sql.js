const selectPedido = `
  SELECT p.id,
         p.cliente_id,
         c.nombre  AS cliente_nombre,
         p.estado_id,
         est.codigo AS estado_codigo,
         est.nombre AS estado_nombre,
         p.canal_id,
         can.nombre AS canal_nombre,
         p.medio_pago_id,
         mp.nombre  AS medio_pago_nombre,
         p.fecha,
         p.fecha_entrega,
         p.descuento,
         p.total,
         p.notas,
         p.created_at,
         p.updated_at
    FROM pedido p
    LEFT JOIN cliente   c   ON c.id   = p.cliente_id
    LEFT JOIN parametro est ON est.id = p.estado_id
    LEFT JOIN parametro can ON can.id = p.canal_id
    LEFT JOIN parametro mp  ON mp.id  = p.medio_pago_id
`

const findAll = `${selectPedido} ORDER BY p.fecha DESC`

const findByCliente = `${selectPedido} WHERE p.cliente_id = $1 ORDER BY p.fecha DESC`

const findById = `${selectPedido} WHERE p.id = $1`

const findDetallesByPedido = `
  SELECT pd.id,
         pd.receta_id,
         r.nombre AS receta_nombre,
         r.foto   AS receta_foto,
         pd.cantidad,
         pd.costo_receta,
         pd.precio_unitario,
         pd.descuento,
         pd.total_linea
    FROM pedido_detalle pd
    JOIN receta r ON r.id = pd.receta_id
   WHERE pd.pedido_id = $1
   ORDER BY pd.id
`

// El estado por defecto es PENDIENTE si el cliente no manda uno.
const insert = `
  INSERT INTO pedido (cliente_id, usuario_id, estado_id, canal_id, medio_pago_id,
                      fecha_entrega, descuento, notas)
  VALUES ($1, $2,
          COALESCE($3::bigint, fn_parametro_id('ESTADO_PEDIDO', 'PENDIENTE')),
          $4, $5, $6, $7, $8)
  RETURNING id
`

// precio_unitario y costo_receta NO vienen del cliente: se leen de la base en el
// instante de la venta para que queden "fotografiados" y no cambien despues.
const insertDetalle = `
  INSERT INTO pedido_detalle (pedido_id, receta_id, cantidad, costo_receta, precio_unitario, descuento)
  SELECT $1,
         r.id,
         $3,
         COALESCE(vc.costo_insumos, 0),
         r.precio_venta,
         $4
    FROM receta r
    LEFT JOIN v_receta_costo_actual vc ON vc.id = r.id
   WHERE r.id = $2
     AND r.activo = true
  RETURNING id
`

const deleteDetallesByPedido = `
  DELETE FROM pedido_detalle WHERE pedido_id = $1
`

// total = suma de las lineas menos el descuento del pedido (nunca negativo).
const recalcularTotal = `
  UPDATE pedido
     SET total = GREATEST(
           COALESCE((SELECT sum(pd.total_linea)
                       FROM pedido_detalle pd
                      WHERE pd.pedido_id = pedido.id), 0) - pedido.descuento,
           0)
   WHERE id = $1
  RETURNING id
`

const update = `
  UPDATE pedido
     SET cliente_id    = $2,
         estado_id     = COALESCE($3::bigint, estado_id),
         canal_id      = $4,
         medio_pago_id = $5,
         fecha_entrega = $6,
         descuento     = $7,
         notas         = $8,
         modificado_por = $9
   WHERE id = $1
     AND estado_id <> fn_parametro_id('ESTADO_PEDIDO', 'ANULADO')
  RETURNING id
`

// Anular reemplaza al DELETE: un pedido vendido nunca se borra, queda como ANULADO.
const anular = `
  UPDATE pedido
     SET estado_id = fn_parametro_id('ESTADO_PEDIDO', 'ANULADO'),
         modificado_por = $2
   WHERE id = $1
     AND estado_id <> fn_parametro_id('ESTADO_PEDIDO', 'ANULADO')
  RETURNING id
`

const findEstadoCodigo = `
  SELECT est.codigo
    FROM pedido p
    JOIN parametro est ON est.id = p.estado_id
   WHERE p.id = $1
`

module.exports = {
  findAll,
  findByCliente,
  findById,
  findDetallesByPedido,
  insert,
  insertDetalle,
  deleteDetallesByPedido,
  recalcularTotal,
  update,
  anular,
  findEstadoCodigo,
}
