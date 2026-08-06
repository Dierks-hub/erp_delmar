-- Unicidad sólo entre filas activas.
--
-- Problema: estas tablas usan borrado lógico (activo = false), pero sus
-- constraints UNIQUE se evalúan sobre todas las filas. Una receta dada de baja
-- seguía ocupando su nombre, así que crear otra igual devolvía 23505 y el
-- usuario veía "Ya existe una receta con ese nombre" sin ver ninguna.
--
-- Solución: reemplazar cada UNIQUE por un índice único parcial con WHERE activo.
-- Las filas inactivas dejan de bloquear, y el historial queda intacto: los
-- pedidos viejos siguen apuntando a la receta original, que es otra fila.
--
-- Los nombres de constraint (tabla_columna_key) son los que genera PostgreSQL
-- por defecto para un UNIQUE de una sola columna.

BEGIN;

ALTER TABLE receta DROP CONSTRAINT receta_nombre_key;
CREATE UNIQUE INDEX uq_receta_nombre_activa ON receta (nombre) WHERE activo;

ALTER TABLE caja DROP CONSTRAINT caja_nombre_key;
CREATE UNIQUE INDEX uq_caja_nombre_activa ON caja (nombre) WHERE activo;

ALTER TABLE marca DROP CONSTRAINT marca_nombre_key;
CREATE UNIQUE INDEX uq_marca_nombre_activa ON marca (nombre) WHERE activo;

-- NULLS NOT DISTINCT se conserva: dos insumos sin marca y mismo envase tienen
-- que seguir chocando entre sí.
ALTER TABLE producto DROP CONSTRAINT uq_producto_variante;
CREATE UNIQUE INDEX uq_producto_variante_activo
    ON producto (caja_id, marca_id, contenido_neto, unidad_medida_id)
    NULLS NOT DISTINCT
    WHERE activo;

COMMIT;
