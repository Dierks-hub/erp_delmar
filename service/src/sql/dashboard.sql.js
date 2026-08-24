// Los pedidos ANULADOS no cuentan en ninguna métrica de venta.
const noAnulado = `p.estado_id <> fn_parametro_id('ESTADO_PEDIDO', 'ANULADO')`

// El servidor corre en UTC, así que "hoy" y "este mes" hay que calcularlos en la
// zona del negocio: si no, un pedido de las 21:00 en Chile cae al día siguiente
// y aparece en el día equivocado.
//
// La zona va escrita en la consulta y no en un `SET TIME ZONE` del pool porque
// Neon usa PgBouncer en modo transacción: ahí una conexión se reutiliza entre
// peticiones y el estado de sesión no es confiable.
const zona = process.env.TZ_NEGOCIO || 'America/Santiago'

// Comienzo del día o del mes en hora local, devuelto como timestamptz para poder
// compararlo contra las columnas, que también lo son. El doble AT TIME ZONE no
// es redundante: el primero lleva a hora local para truncar y el segundo
// devuelve ese instante a timestamptz.
const inicioDe = (unidad) => `(date_trunc('${unidad}', now() AT TIME ZONE '${zona}') AT TIME ZONE '${zona}')`

// La columna llevada a hora local antes de truncar: es lo que decide en qué día
// o mes cae cada fila al agrupar.
const localDe = (columna, unidad) => `date_trunc('${unidad}', ${columna} AT TIME ZONE '${zona}')`

const resumenHoy = `
  SELECT count(*)::int                  AS pedidos,
         COALESCE(sum(p.total), 0)      AS total
    FROM pedido p
   WHERE p.fecha >= ${inicioDe('day')}
     AND ${noAnulado}
`

// El despacho viaja aparte porque `total` lo incluye pero la ganancia no: sin
// este dato no hay forma de calcular el margen sobre la venta de productos.
const resumenMes = `
  SELECT count(*)::int                        AS pedidos,
         COALESCE(sum(p.total), 0)            AS total,
         COALESCE(sum(p.costo_entrega), 0)    AS despacho
    FROM pedido p
   WHERE p.fecha >= ${inicioDe('month')}
     AND ${noAnulado}
`

// La ganancia sale de la vista, que ya descuenta el costo fotografiado al vender.
const gananciaMes = `
  SELECT COALESCE(sum(g.ganancia), 0)     AS ganancia,
         COALESCE(sum(g.costo_insumos), 0) AS costo_insumos
    FROM v_pedido_ganancia g
    JOIN pedido p ON p.id = g.pedido_id
   WHERE p.fecha >= ${inicioDe('month')}
     AND ${noAnulado}
`

const gananciaHoy = `
  SELECT COALESCE(sum(g.ganancia), 0) AS ganancia
    FROM v_pedido_ganancia g
    JOIN pedido p ON p.id = g.pedido_id
   WHERE p.fecha >= ${inicioDe('day')}
     AND ${noAnulado}
`

// Series para los gráficos. Devuelven sólo los días o meses con movimiento: el
// relleno de los vacíos lo hace el controlador, junto con las etiquetas.
// La fecha sale como texto y no como date: pg convierte un `date` en un Date de
// JS y ahí la clave deja de ser comparable contra el 'YYYY-MM-DD' que arma el
// controlador para rellenar los huecos.
const ventasUltimosDias = `
  SELECT to_char(${localDe('p.fecha', 'day')}, 'YYYY-MM-DD') AS dia,
         COALESCE(sum(p.total), 0)                           AS total
    FROM pedido p
   WHERE p.fecha >= ${inicioDe('day')} - interval '6 days'
     AND ${noAnulado}
   GROUP BY 1
   ORDER BY 1
`

// Las cuatro métricas del mes salen de la misma pasada: ya se está recorriendo
// la vista y los pedidos, así que pedir una columna más no cuesta nada, y una
// consulta por métrica serían cuatro viajes para dibujar la misma pantalla.
const resumenUltimosMeses = `
  SELECT to_char(${localDe('p.fecha', 'month')}, 'YYYY-MM-DD') AS mes,
         COALESCE(sum(p.total), 0)                             AS ventas,
         COALESCE(sum(p.costo_entrega), 0)                     AS despacho,
         COALESCE(sum(g.costo_insumos), 0)                     AS insumos,
         COALESCE(sum(g.ganancia), 0)                          AS ganancia
    FROM v_pedido_ganancia g
    JOIN pedido p ON p.id = g.pedido_id
   WHERE p.fecha >= ${inicioDe('month')} - interval '5 months'
     AND ${noAnulado}
   GROUP BY 1
   ORDER BY 1
`

// Las compras ANULADAS tampoco cuentan como gasto.
const compraNoAnulada = `c.estado_id <> fn_parametro_id('ESTADO_COMPRA', 'ANULADA')`

const comprasMes = `
  SELECT count(*)::int             AS compras,
         COALESCE(sum(c.total), 0) AS total
    FROM compra c
   WHERE c.fecha_compra >= ${inicioDe('month')}
     AND ${compraNoAnulada}
`

// Lo efectivamente cobrado, no lo facturado: es la mitad de entrada de la caja.
const cobradoMes = `
  SELECT COALESCE(sum(p.monto_abonado), 0) AS total
    FROM pedido p
   WHERE p.fecha >= ${inicioDe('month')}
     AND ${noAnulado}
`

// Lo que falta cobrar, sin importar el estado de entrega: desde la 005 un
// pedido entregado puede seguir debiendo plata.
const porCobrar = `
  SELECT COALESCE(sum(p.total - p.monto_abonado), 0) AS total,
         count(*)::int                               AS pedidos
    FROM pedido p
   WHERE p.total > p.monto_abonado
     AND ${noAnulado}
`

// Reemplaza a la vieja consulta de pendientes: devuelve los tres estados de una
// pasada y de ahi sale tanto el grafico como el contador de la tarjeta.
//
// Se parte de `parametro` y no de `pedido` para que un estado sin pedidos igual
// devuelva su fila en 0: un grafico al que le falta una categoria miente por
// omision.
//
// Dos conteos porque son dos preguntas distintas: el grafico muestra el mes,
// pero los pendientes se cuentan completos — un pedido de julio sin entregar
// sigue estando sin entregar en agosto. El FILTER evita tener que ir dos veces.
const pedidosPorEstado = `
  SELECT est.codigo,
         est.nombre,
         count(p.id) FILTER (WHERE p.fecha >= ${inicioDe('month')})::int AS cantidad_mes,
         count(p.id)::int                                                      AS cantidad_total
    FROM parametro       est
    JOIN tipo_parametro  tp ON tp.id = est.tipo_parametro_id
    LEFT JOIN pedido     p  ON p.estado_id = est.id
   WHERE tp.codigo = 'ESTADO_PEDIDO'
     AND est.activo
   GROUP BY est.id, est.codigo, est.nombre, est.orden
   ORDER BY est.orden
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
     AND p.fecha_entrega >= ${inicioDe('day')}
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
  gananciaHoy,
  comprasMes,
  cobradoMes,
  porCobrar,
  pedidosPorEstado,
  ventasUltimosDias,
  resumenUltimosMeses,
  proximasEntregas,
  ultimosPedidos,
  stockBajo,
}
