# Migraciones

## Regla

**Los cambios en la base de datos los ejecuta el usuario, desde DBeaver.**

Claude (o cualquier asistente) **no** debe conectarse a la base ni ejecutar SQL
que modifique datos o estructura: ni `ALTER`, ni `DROP`, ni `INSERT`, ni
`UPDATE`, ni `DELETE`, ni scripts que lo hagan por detrás.

Cuando haga falta un cambio en la base, se deja acá un archivo `.sql` numerado,
listo para copiar y pegar en DBeaver, y se avisa en la conversación. Nada más.

Esto aplica también a los scripts de conveniencia: no se agregan runners que
apliquen migraciones automáticamente.

## Cómo aplicarlas

1. Abrir DBeaver, conectado a la base de `DATABASE_URL`. Ojo con cuál: está en
   `service/.env.development` (branch de desarrollo en Neon) y en
   `service/.env.production` (la base real). Conviene probar la migración en
   desarrollo antes de aplicarla en producción.

   **Cada migración va en las dos bases.** Aplicarla en una sola deja la otra
   rota, y el síntoma engaña: el backend falla mientras el `SELECT` de
   verificación en DBeaver dice que todo está bien, porque cada uno está mirando
   una base distinta. Para saber contra cuál trabaja el backend, mirar la línea
   que imprime al arrancar: `Entorno: development | Base: ep-xxxxx`.
2. Abrir el archivo `.sql` pendiente.
3. Revisar el contenido antes de ejecutar.
4. Ejecutar el script completo (los archivos traen su propio `BEGIN` / `COMMIT`).

## Convenciones

- Numeración correlativa: `001_`, `002_`, … Se aplican en ese orden.
- Cada archivo empieza con un comentario que explica **qué problema resuelve**,
  no sólo qué hace. Dentro de un año el `WHERE activo` de un índice sin
  explicación parece un capricho.
- Después de aplicar una migración hay que reflejar el cambio en `BD.md`, que es
  el esquema de referencia para crear la base desde cero.

## Historial

| Archivo | Estado | Qué resuelve |
| --- | --- | --- |
| `001_unicidad_solo_activos.sql` | Aplicada el 05-08-2026 | Los nombres de recetas, cajas y marcas dadas de baja quedaban ocupados para siempre, porque las constraints `UNIQUE` no miran la columna `activo`. |
| `002_ingrediente_sin_cantidad.sql` | **Sin aplicar** | `receta_ingrediente.cantidad` era `NOT NULL`, así que no se podían cargar ingredientes "al gusto" sin inventar un número. |
| `003_pedido_entrega.sql` | Aplicada el 06-08-2026 | No se registraba si el pedido se retira o se despacha, ni cuánto se cobró por el envío. `canal_venta` no servía: dice de dónde vino el pedido, no cómo se entrega. |
| `004_pedido_direccion_entrega.sql` | **Sin aplicar** | Un pedido con despacho no tenía dónde anotar la dirección, así que terminaba en `notas`. No sirve `cliente.direccion`: la del pedido es histórica y puede ser otra. |
| `005_pedido_monto_abonado.sql` | **Sin aplicar** | `estado_id` mezclaba pago y entrega: marcar ENTREGADO borraba que el pedido estaba PAGADO. El pago pasa a ser un monto y el estado de pago se deriva. |
| `006_movimiento_compra_detalle_set_null.sql` | **Sin aplicar** | No se podía corregir una compra: sacar una línea chocaba con la FK de los movimientos que la originaron, y borrar el movimiento no devuelve el stock (el trigger es AFTER INSERT). |
| `007_stock_reservado.sql` | **Sin aplicar** | Los insumos nunca se descontaban al vender: el stock sólo subía con las compras. Agrega las vistas que calculan lo reservado por pedidos pendientes y lo que queda disponible. |
