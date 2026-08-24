-- Direccion a la que se despacha el pedido.
--
-- Problema: se puede marcar un pedido como DESPACHO y cobrar el envio, pero no
-- hay donde anotar a que direccion va. Hoy eso termina escrito en `notas`, que
-- es texto libre y no se puede leer ni buscar como direccion.
--
-- No se usa `cliente.direccion` para esto, por tres razones:
--   1. La venta de mostrador no tiene cliente y igual puede pedir despacho.
--   2. Un despacho puede ir a otra parte (un regalo, la oficina, la casa de la
--      mama), sin que eso cambie la ficha del cliente.
--   3. Si el cliente se muda y edita su ficha, los pedidos ya despachados
--      pasarian a decir que fueron a la direccion nueva. La direccion del
--      pedido es un dato historico, igual que precio_unitario en la linea.
--
-- Queda nullable a proposito: el retiro en tienda no tiene direccion, y los
-- pedidos ya cargados no tienen como saberla. Que el despacho traiga direccion
-- se exige en el formulario, que es donde se sabe si el tipo de entrega
-- elegido es DESPACHO.

BEGIN;

ALTER TABLE pedido
    ADD COLUMN direccion_entrega text;

COMMIT;
