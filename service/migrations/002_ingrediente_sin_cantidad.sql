-- Ingredientes "al gusto": cantidad opcional.
--
-- Problema: hay recetas con ingredientes que no tienen cantidad medible
-- ("caramelo líquido al gusto", "sal a gusto"). Hoy `cantidad` es NOT NULL con
-- CHECK (cantidad > 0), asi que esas recetas no se pueden cargar tal como estan
-- escritas y obligan a inventar un numero.
--
-- Solucion: permitir NULL. El ingrediente sigue vinculado a su insumo y aparece
-- en la receta, pero no suma al costo ni descuenta stock. `sum()` en las vistas
-- de costo ignora los NULL por si mismo, asi que el total sale de los demas
-- ingredientes; en pantalla hay que avisar que ese costo queda subestimado.
--
-- El CHECK se recrea para que un valor presente siga teniendo que ser > 0: se
-- acepta "sin cantidad", no una cantidad cero o negativa.

BEGIN;

ALTER TABLE receta_ingrediente ALTER COLUMN cantidad DROP NOT NULL;

ALTER TABLE receta_ingrediente DROP CONSTRAINT receta_ingrediente_cantidad_check;
ALTER TABLE receta_ingrediente
    ADD CONSTRAINT receta_ingrediente_cantidad_check
    CHECK (cantidad IS NULL OR cantidad > 0);

COMMIT;
