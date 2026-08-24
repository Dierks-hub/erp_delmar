-- Tipo de entrega y costo de despacho en el pedido.
--
-- Problema: hoy no se registra si el pedido se retira o se despacha, ni cuanto
-- se cobro por el envio. `canal_venta` no sirve para esto: dice de donde vino
-- el pedido (Tienda / WhatsApp / Web), no como se entrega.
--
-- Se modela como catalogo en `parametro`, igual que estado, canal y medio de
-- pago, para poder sumar casos ("Delivery externo") sin otra migracion.
--
-- El costo de entrega SUMA al total del pedido: es plata que paga el cliente.
-- Los pedidos ya cargados quedan en 0 por el DEFAULT, asi que sus totales no
-- cambian.

BEGIN;

INSERT INTO tipo_parametro (codigo, nombre)
VALUES ('TIPO_ENTREGA', 'Tipos de entrega');

INSERT INTO parametro (tipo_parametro_id, codigo, nombre, orden)
SELECT tp.id, v.codigo, v.nombre, v.orden
  FROM tipo_parametro tp,
       (VALUES ('RETIRO',   'Retiro en tienda',     1),
               ('DESPACHO', 'Despacho a domicilio', 2)) AS v(codigo, nombre, orden)
 WHERE tp.codigo = 'TIPO_ENTREGA';

ALTER TABLE pedido
    ADD COLUMN tipo_entrega_id bigint REFERENCES parametro(id),
    ADD COLUMN costo_entrega   numeric(14,2) NOT NULL DEFAULT 0
        CHECK (costo_entrega >= 0);

COMMIT;
