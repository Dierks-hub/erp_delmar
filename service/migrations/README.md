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

1. Abrir DBeaver, conectado a la base de `DATABASE_URL` (está en `service/.env`).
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
