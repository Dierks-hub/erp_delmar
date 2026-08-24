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
         p.tipo_entrega_id,
         te.codigo  AS tipo_entrega_codigo,
         te.nombre  AS tipo_entrega_nombre,
         p.fecha,
         p.fecha_entrega,
         p.costo_entrega,
         p.direccion_entrega,
         p.descuento,
         p.total,
         p.monto_abonado,
         p.notas,
         p.created_at,
         p.updated_at
    FROM pedido p
    LEFT JOIN cliente   c   ON c.id   = p.cliente_id
    LEFT JOIN parametro est ON est.id = p.estado_id
    LEFT JOIN parametro can ON can.id = p.canal_id
    LEFT JOIN parametro mp  ON mp.id  = p.medio_pago_id
    LEFT JOIN parametro te  ON te.id  = p.tipo_entrega_id
`

// El orden del estado sale del catalogo (parametro.orden): pendientes primero y
// anulados al fondo, sin repetir esa lista aca. Dentro de cada estado manda la
// fecha.
const ordenPedidos = 'ORDER BY est.orden, p.fecha DESC'

const findAll = `${selectPedido} ${ordenPedidos}`

const findByCliente = `${selectPedido} WHERE p.cliente_id = $1 ${ordenPedidos}`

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

// Todo pedido nace PENDIENTE, sin excepcion: el estado no se recibe.
//
// Es lo que mantiene honesto al inventario. Los insumos se mueven cuando cambia
// el estado, y el estado cambia por un solo endpoint (PATCH /:id/estado), asi
// que hay un unico lugar donde el stock puede moverse. Si un pedido pudiera
// nacer ENTREGADO se venderia sin descontar nada.
//
// Para la venta de mostrador el front hace las dos llamadas: crear y entregar.
const insert = `
  INSERT INTO pedido (cliente_id, usuario_id, estado_id, canal_id, medio_pago_id,
                      fecha_entrega, tipo_entrega_id, costo_entrega, direccion_entrega,
                      descuento, notas, monto_abonado)
  VALUES ($1, $2,
          fn_parametro_id('ESTADO_PEDIDO', 'PENDIENTE'),
          $3, $4, $5, $6, $7, $8, $9, $10, $11)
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

// total = suma de las lineas + costo de entrega - descuento (nunca negativo).
const recalcularTotal = `
  UPDATE pedido
     SET total = GREATEST(
           COALESCE((SELECT sum(pd.total_linea)
                       FROM pedido_detalle pd
                      WHERE pd.pedido_id = pedido.id), 0)
             + pedido.costo_entrega
             - pedido.descuento,
           0)
   WHERE id = $1
  RETURNING id
`

// Editar el pedido no toca `monto_abonado`: el pago va por su propio endpoint y
// no deberia irse a cero por corregir una linea. Tampoco toca el estado: eso es
// exclusivo de `cambiarEstado`, que es donde se mueve el stock.
//
// Un pedido ENTREGADO tampoco se edita. Editar reinserta las lineas, y los
// movimientos de stock que descontaron los insumos apuntan a las lineas viejas:
// quedarian huerfanos (la FK es ON DELETE SET NULL) y el consumo registrado
// dejaria de corresponder a lo que dice el pedido. Si hay que corregir uno ya
// entregado, se devuelve a PENDIENTE —lo que reintegra los insumos—, se corrige
// y se vuelve a entregar.
const update = `
  UPDATE pedido
     SET cliente_id    = $2,
         canal_id      = $3,
         medio_pago_id = $4,
         fecha_entrega = $5,
         tipo_entrega_id = $6,
         costo_entrega = $7,
         direccion_entrega = $8,
         descuento     = $9,
         notas         = $10,
         modificado_por = $11
   WHERE id = $1
     AND estado_id NOT IN (fn_parametro_id('ESTADO_PEDIDO', 'ANULADO'),
                           fn_parametro_id('ESTADO_PEDIDO', 'ENTREGADO'))
  RETURNING id
`

// El pago se guarda como el total abonado hasta ahora, no como un incremento:
// asi reintentar la misma llamada no cobra dos veces. El estado de pago no se
// guarda, se deriva de (monto_abonado, total).
//
// No se puede abonar mas que el total. El limite va en el WHERE y no en un CHECK
// de la tabla porque `total` se recalcula al editar las lineas del pedido: un
// CHECK haria fallar esa edicion cuando el pedido ya estaba pagado y el total
// baja, que es un caso legitimo.
const registrarPago = `
  UPDATE pedido
     SET monto_abonado = $2,
         modificado_por = $3
   WHERE id = $1
     AND estado_id <> fn_parametro_id('ESTADO_PEDIDO', 'ANULADO')
     AND $2::numeric <= total
  RETURNING id
`

// Mover el pedido de estado no pasa por `update`: ese borra y reinserta las
// lineas, y al reinsertarlas volveria a congelar precio_unitario y costo_receta
// con los valores de hoy. Marcar un pedido como PAGADO no puede reescribir lo
// que se cobro el dia de la venta.
const cambiarEstado = `
  UPDATE pedido
     SET estado_id = fn_parametro_id('ESTADO_PEDIDO', $2),
         modificado_por = $3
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

// --- Insumos: reserva al tomar el pedido, consumo al entregarlo ---------------

// Faltantes de un pedido que YA esta PENDIENTE (dentro de la transaccion que lo
// creo o edito). Como el propio pedido ya entra en v_stock_reservado, alcanza
// con mirar que insumos quedaron con disponible negativo: ese negativo es
// exactamente lo que falta comprar.
//
// Devuelve una fila por (receta, insumo) para poder armar el aviso agrupado por
// receta. Si dos recetas del pedido comparten el insumo escaso, ambas aparecen:
// las dos estan efectivamente en problemas.
const faltantesPorReserva = `
  WITH usados AS (
    SELECT DISTINCT pd.receta_id, ri.producto_id
      FROM pedido_detalle pd
      JOIN receta_ingrediente ri ON ri.receta_id = pd.receta_id
     WHERE pd.pedido_id = $1
       AND ri.cantidad IS NOT NULL
  )
  SELECT r.nombre                                        AS receta,
         d.nombre                                        AS insumo,
         d.unidad,
         round(-d.stock_disponible * d.contenido_neto, 2) AS falta_en_unidad,
         round(-d.stock_disponible, 3)                    AS falta_envases
    FROM usados u
    JOIN v_stock_disponible d ON d.id = u.producto_id
    JOIN receta r             ON r.id = u.receta_id
   WHERE d.stock_disponible < 0
   ORDER BY r.nombre, d.nombre
`

// Faltantes al entregar. Aca el pedido ya salio de PENDIENTE (el UPDATE de
// estado corre antes, en la misma transaccion), asi que no cuenta en la reserva:
// hay que comparar lo que necesita contra lo que queda disponible para el.
const faltantesParaEntrega = `
  WITH necesidad AS (
    SELECT ri.producto_id,
           sum(pd.cantidad * ri.cantidad / nullif(p.contenido_neto, 0)) AS envases
      FROM pedido_detalle pd
      JOIN receta_ingrediente ri ON ri.receta_id = pd.receta_id
      JOIN producto p            ON p.id = ri.producto_id
     WHERE pd.pedido_id = $1
       AND ri.cantidad IS NOT NULL
     GROUP BY ri.producto_id
  ),
  usados AS (
    SELECT DISTINCT pd.receta_id, ri.producto_id
      FROM pedido_detalle pd
      JOIN receta_ingrediente ri ON ri.receta_id = pd.receta_id
     WHERE pd.pedido_id = $1
       AND ri.cantidad IS NOT NULL
  )
  SELECT r.nombre AS receta,
         d.nombre AS insumo,
         d.unidad,
         round((n.envases - d.stock_disponible) * d.contenido_neto, 2) AS falta_en_unidad,
         round(n.envases - d.stock_disponible, 3)                      AS falta_envases
    FROM necesidad n
    JOIN v_stock_disponible d ON d.id = n.producto_id
    JOIN usados u             ON u.producto_id = n.producto_id
    JOIN receta r             ON r.id = u.receta_id
   WHERE n.envases > d.stock_disponible
   ORDER BY r.nombre, d.nombre
`

// El consumo real: un movimiento por ingrediente de cada linea, en negativo. El
// trigger de movimiento_stock baja producto.stock_actual y, por ser salida, deja
// ultimo_costo intacto.
//
// pedido_detalle_id enlaza el consumo con la venta que lo causo, que es lo que
// despues permite reversar la anulacion y saber por que bajo el stock.
const insertarSalidasVenta = `
  INSERT INTO movimiento_stock (producto_id, tipo_movimiento_id, cantidad,
                                pedido_detalle_id, usuario_id, observacion)
  SELECT ri.producto_id,
         fn_parametro_id('TIPO_MOVIMIENTO', 'SALIDA_VENTA'),
         -round(pd.cantidad * ri.cantidad / nullif(p.contenido_neto, 0), 3),
         pd.id,
         $2,
         'Consumo del pedido ' || pd.pedido_id
    FROM pedido_detalle pd
    JOIN receta_ingrediente ri ON ri.receta_id = pd.receta_id
    JOIN producto p            ON p.id = ri.producto_id
   WHERE pd.pedido_id = $1
     AND ri.cantidad IS NOT NULL
     -- El kardex prohibe movimientos en cero, y una pizca de algo en un envase
     -- gigante puede redondear a cero.
     AND round(pd.cantidad * ri.cantidad / nullif(p.contenido_neto, 0), 3) > 0
`

// Devolver el stock de un pedido que se entrego y despues se anulo. El kardex es
// inmutable, asi que no se borra la salida: se escribe la entrada opuesta.
const revertirSalidasVenta = `
  INSERT INTO movimiento_stock (producto_id, tipo_movimiento_id, cantidad,
                                pedido_detalle_id, usuario_id, observacion)
  SELECT ms.producto_id,
         fn_parametro_id('TIPO_MOVIMIENTO', 'AJUSTE'),
         -ms.cantidad,
         ms.pedido_detalle_id,
         $2,
         'Reverso del consumo del pedido ' || $1::text
    FROM movimiento_stock ms
    JOIN pedido_detalle pd ON pd.id = ms.pedido_detalle_id
   WHERE pd.pedido_id = $1
     AND ms.tipo_movimiento_id = fn_parametro_id('TIPO_MOVIMIENTO', 'SALIDA_VENTA')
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
  cambiarEstado,
  registrarPago,
  anular,
  findEstadoCodigo,
  faltantesPorReserva,
  faltantesParaEntrega,
  insertarSalidasVenta,
  revertirSalidasVenta,
}
