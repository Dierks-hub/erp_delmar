// Los pedidos ANULADOS no cuentan en ninguna métrica de venta.
const noAnulado = `p.estado_id <> fn_parametro_id('ESTADO_PEDIDO', 'ANULADO')`

const resumenHoy = `
  SELECT count(*)::int                  AS pedidos,
         COALESCE(sum(p.total), 0)      AS total
    FROM pedido p
   WHERE p.fecha >= date_trunc('day', now())
     AND ${noAnulado}
`

const resumenMes = `
  SELECT count(*)::int                  AS pedidos,
         COALESCE(sum(p.total), 0)      AS total
    FROM pedido p
   WHERE p.fecha >= date_trunc('month', now())
     AND ${noAnulado}
`

// La ganancia sale de la vista, que ya descuenta el costo fotografiado al vender.
const gananciaMes = `
  SELECT COALESCE(sum(g.ganancia), 0)     AS ganancia,
         COALESCE(sum(g.costo_insumos), 0) AS costo_insumos
    FROM v_pedido_ganancia g
    JOIN pedido p ON p.id = g.pedido_id
   WHERE p.fecha >= date_trunc('month', now())
     AND ${noAnulado}
`

const pendientes = `
  SELECT count(*)::int AS cantidad
    FROM pedido p
   WHERE p.estado_id = fn_parametro_id('ESTADO_PEDIDO', 'PENDIENTE')
`

const proximasEntregas = `
  SELECT p.id,
         c.nombre   AS cliente_nombre,
         p.fecha_entrega,
         p.total,
         est.codigo AS estado_codigo,
         est.nombre AS estado_nombre
    FROM pedido p
    LEFT JOIN cliente   c   ON c.id = p.cliente_id
    JOIN      parametro est ON est.id = p.estado_id
   WHERE p.fecha_entrega IS NOT NULL
     AND p.fecha_entrega >= date_trunc('day', now())
     AND ${noAnulado}
   ORDER BY p.fecha_entrega
   LIMIT 5
`

const ultimosPedidos = `
  SELECT p.id,
         c.nombre   AS cliente_nombre,
         p.fecha,
         p.total,
         est.codigo AS estado_codigo,
         est.nombre AS estado_nombre
    FROM pedido p
    LEFT JOIN cliente   c   ON c.id = p.cliente_id
    JOIN      parametro est ON est.id = p.estado_id
   ORDER BY p.fecha DESC
   LIMIT 5
`

const stockBajo = `
  SELECT id, nombre, stock_actual, stock_minimo
    FROM v_stock_bajo
   ORDER BY stock_actual
   LIMIT 5
`

module.exports = {
  resumenHoy,
  resumenMes,
  gananciaMes,
  pendientes,
  proximasEntregas,
  ultimosPedidos,
  stockBajo,
}
