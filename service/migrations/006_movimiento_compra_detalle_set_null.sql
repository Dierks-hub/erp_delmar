-- Permitir corregir una compra ya registrada.
--
-- Problema: al editar una compra hay que poder sacar una linea (te equivocaste
-- de insumo). Hoy no se puede: `movimiento_stock.compra_detalle_id` referencia
-- a `compra_detalle` sin accion al borrar, asi que el DELETE de la linea choca
-- contra los movimientos que la originaron.
--
-- Borrar tambien los movimientos no es opcion: el trigger que mueve el stock es
-- AFTER INSERT, asi que borrar un movimiento NO devuelve el stock. El kardex es
-- append-only por diseno y hay que respetarlo: corregir se hace agregando un
-- movimiento que compense, nunca borrando el original.
--
-- Con ON DELETE SET NULL la linea de compra se puede reemplazar, y el
-- movimiento historico sobrevive: pierde el puntero a la linea que ya no
-- existe, pero conserva producto, cantidad, costo, fecha y observacion.
--
-- Es el mismo criterio que ya usa `pedido_detalle_id` en esa misma tabla.

BEGIN;

ALTER TABLE movimiento_stock
    DROP CONSTRAINT movimiento_stock_compra_detalle_id_fkey;

ALTER TABLE movimiento_stock
    ADD CONSTRAINT movimiento_stock_compra_detalle_id_fkey
    FOREIGN KEY (compra_detalle_id) REFERENCES compra_detalle(id) ON DELETE SET NULL;

COMMIT;
