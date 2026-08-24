-- Separar el pago del estado del pedido.
--
-- Problema: `estado_id` venia cargando dos hechos independientes. PAGADO y
-- ENTREGADO no son dos pasos de una misma fila: un encargo se puede pagar por
-- adelantado y entregarse el sabado, y otro se puede llevar hoy y pagar la
-- semana que viene. Como el campo es uno solo, al marcar ENTREGADO un pedido
-- que estaba PAGADO se borraba el hecho de que la plata habia entrado.
--
-- Solucion: `estado_id` queda solo para la entrega (PENDIENTE -> ENTREGADO, y
-- ANULADO en cualquier momento), y el pago pasa a ser un monto.
--
-- Se guarda el monto y no un estado (SIN_PAGAR / ABONADO / PAGADO) porque
-- "abonado" sin cifra no sirve: para cobrar el saldo hay que saber cuanto falta.
-- El estado de pago se deriva del par (monto_abonado, total), asi que no puede
-- quedar en desacuerdo con la plata:
--     0             -> sin pagar
--     0 < x < total -> abonado, saldo = total - x
--     x >= total    -> pagado
--
-- No se puede abonar mas que el total, pero ese limite no va como CHECK de la
-- tabla: `total` se recalcula al editar las lineas del pedido, y un CHECK haria
-- fallar esa edicion cuando el pedido ya estaba pagado y el total baja. La regla
-- vive en el WHERE del endpoint de pago.

BEGIN;

ALTER TABLE pedido
    ADD COLUMN monto_abonado numeric(14,2) NOT NULL DEFAULT 0
        CHECK (monto_abonado >= 0);

-- Los que estaban en PAGADO: la plata entro, y la entrega sigue pendiente
-- (si se hubieran entregado estarian en ENTREGADO, no en PAGADO).
UPDATE pedido
   SET monto_abonado = total,
       estado_id     = fn_parametro_id('ESTADO_PEDIDO', 'PENDIENTE')
 WHERE estado_id = fn_parametro_id('ESTADO_PEDIDO', 'PAGADO');

-- Los ENTREGADO se dan por pagados. Es un supuesto, no un dato: el modelo viejo
-- pisaba el pago al marcar la entrega, asi que la plata de estos pedidos no
-- quedo registrada en ningun lado. Se asume pagado porque la mercaderia se
-- entrega contra pago; si tienes pedidos fiados entregados, borra este UPDATE
-- antes de ejecutar y corrigelos a mano.
UPDATE pedido
   SET monto_abonado = total
 WHERE estado_id = fn_parametro_id('ESTADO_PEDIDO', 'ENTREGADO');

-- Ya nadie apunta a PAGADO. Se desactiva en vez de borrarlo: el catalogo es
-- historico y un DELETE romperia cualquier fila vieja que lo referencie.
UPDATE parametro
   SET activo = false
 WHERE tipo_parametro_id = (SELECT id FROM tipo_parametro WHERE codigo = 'ESTADO_PEDIDO')
   AND codigo = 'PAGADO';

COMMIT;
