-- 007: reserva de insumos por pedidos pendientes.
--
-- Un pedido PENDIENTE compromete los insumos de sus recetas aunque todavia no
-- se hornee. Ese compromiso NO se guarda en ninguna columna: se calcula sumando
-- los pedidos pendientes.
--
-- La razon es que el pedido se edita borrando y reinsertando sus lineas, y se
-- anula cambiandole el estado. Con una columna `stock_reservado` cada uno de
-- esos caminos tendria que acordarse de recalcularla, y el que se olvide deja
-- insumos retenidos por un pedido que ya no existe, sin forma obvia de
-- liberarlos. Calculandola, editar / anular / entregar liberan la reserva solos.
--
-- El stock fisico (producto.stock_actual) no se toca al reservar: sigue siendo
-- lo que hay en la bodega. Recien baja al entregar, con su movimiento en el
-- kardex.

-- Cuanto tiene comprometido cada insumo, en ENVASES.
-- La receta pide en gramos y el stock esta en envases, asi que se divide por
-- contenido_neto: 200 g de un envase de 250 g son 0,8 envases.
-- Los ingredientes "al gusto" (cantidad NULL) no reservan nada.
CREATE OR REPLACE VIEW v_stock_reservado AS
SELECT ri.producto_id,
       sum(pd.cantidad * ri.cantidad / nullif(p.contenido_neto, 0)) AS stock_reservado
  FROM pedido ped
  JOIN pedido_detalle pd     ON pd.pedido_id = ped.id
  JOIN receta_ingrediente ri ON ri.receta_id = pd.receta_id
  JOIN producto p            ON p.id = ri.producto_id
 WHERE ped.estado_id = fn_parametro_id('ESTADO_PEDIDO', 'PENDIENTE')
   AND ri.cantidad IS NOT NULL
 GROUP BY ri.producto_id;

-- Lo que realmente se puede comprometer hoy: lo que hay menos lo reservado.
-- Puede quedar negativo, y eso es informacion util: significa que hay pedidos
-- tomados que no alcanzan a producirse con el stock actual.
CREATE OR REPLACE VIEW v_stock_disponible AS
SELECT p.id,
       p.nombre,
       p.contenido_neto,
       um.codigo AS unidad,
       p.stock_actual,
       COALESCE(r.stock_reservado, 0)                     AS stock_reservado,
       p.stock_actual - COALESCE(r.stock_reservado, 0)    AS stock_disponible
  FROM producto p
  JOIN parametro um          ON um.id = p.unidad_medida_id
  LEFT JOIN v_stock_reservado r ON r.producto_id = p.id;