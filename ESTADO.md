# Estado del proyecto

Resumen de lo que está implementado y funcionando. Para la descripción del negocio ver `README.md`,
para el esquema de base de datos `service/BD.md`, y para comandos y estructura `CLAUDE.md`.

Última actualización: 5 de agosto de 2026.

---

## Backend (`service/`)

API Express sobre PostgreSQL (`pg`). Todas las rutas cuelgan de `/api` (ver `src/router/index.js`).
La organización es la misma en todos los módulos: `router → controller → model → sql`.

### Insumos — `/api/products`

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/products` | Listado. Acepta `?caja_id=X` para filtrar por caja. |
| GET | `/products/:id` | Detalle. Es el único que devuelve `ultimo_costo` y los timestamps. |
| POST | `/products` | Alta. |
| PUT | `/products/:id` | Edición (incluye cambiar el insumo de caja). |
| PATCH | `/products/caja` | Traspaso masivo: `{ ids: [], caja_id }`. |
| DELETE | `/products/:id` | Baja lógica (`activo = false`). |

Detalles que conviene tener presentes:

- **La marca y la unidad de medida se pueden crear sobre la marcha.** Si el payload trae
  `marca_nombre` en vez de `marca_id`, el modelo busca la marca por nombre y la inserta si no
  existe, todo dentro de la misma transacción. Lo mismo con `unidad_medida_nombre`.
- **Cada endpoint arma su propio JSON** en lugar de reenviar la fila cruda de `pg`. Los campos
  `numeric` se convierten con `Number()`: sin eso, `contenido_neto` llega como `"250.000"` y en el
  front se lee como 250 mil. Los ids se dejan como string a propósito, porque el front los compara
  contra los `optionValue` de los `Select`, que también son string.
- **El traspaso masivo verifica los choques antes de mover** y es todo o nada. Si algún insumo
  colisiona con `uq_producto_variante` en la caja destino, responde 409 con la lista de los
  conflictivos en vez de un error genérico. La verificación no filtra por `activo`, porque la
  constraint tampoco lo hace: un insumo dado de baja sigue ocupando su combinación de
  marca + envase.

### Cajas — `/api/cajas`

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/cajas` | Listado. |
| GET | `/cajas/:id` | Detalle. |
| POST | `/cajas` | Alta (la categoría se puede crear escribiéndola). |
| PUT | `/cajas/:id` | Edición de nombre, categoría y descripción. |
| DELETE | `/cajas/:id` | Baja lógica, **rechazada con 409 si la caja todavía tiene insumos**. |

El bloqueo de la baja es intencional: como `producto.caja_id` es `NOT NULL`, un insumo no puede
quedar sin caja. Si se permitiera dar de baja una caja con contenido, sus insumos seguirían
existiendo pero sin ninguna familia visible desde el listado de Stock.

### Recetas — `/api/recetas`

CRUD completo más `POST /recetas/:id/foto` para la imagen (multer, 5 MB, JPG/PNG/WebP).

Dos validaciones que conviene conocer:

- **Un insumo no puede repetirse** en la misma receta (`UNIQUE (receta_id, producto_id)`).
  El diálogo lo evita ofreciendo en cada fila sólo los insumos que no están elegidos en otra, y
  el backend distingue ese choque del nombre duplicado por `e.table`, para que el mensaje diga cuál
  de los dos fue.
- **La unicidad del nombre sólo aplica entre recetas activas**, desde la migración
  `001_unicidad_solo_activos.sql`. Antes una receta dada de baja seguía ocupando su nombre.

### Cambios de base de datos

Los ejecuta el usuario desde DBeaver. Los `.sql` numerados viven en `service/migrations/`, con su
propio README y una tabla de qué se aplicó y cuándo.

### Otros módulos

- `/api/clientes` — CRUD completo.
- `/api/pedidos` — alta, edición, listado y `PATCH /pedidos/:id/anular`.
- `/api/marcas`, `/api/unidades-medida`, `/api/categorias`, `/api/parametros` — sólo lectura, para
  poblar los selectores.
- `/api/dashboard` — datos de la pantalla de inicio.

---

## Frontend (`presentation/delmar_front/`)

Vue 3 con `<script setup>`, Pinia, Vue Router y PrimeVue. Autoimport de componentes PrimeVue vía
`unplugin-vue-components`, así que no hace falta importarlos en cada archivo. Está configurado como
PWA (`vite-plugin-pwa`).

### Pantallas

| Pantalla | Estado |
|---|---|
| Inicio | Métricas y accesos rápidos. |
| Insumos | Listado con buscador (nombre y marca), filtros por caja/marca/stock bajo, alta, edición y baja. |
| Stock (cajas) | Listado de cajas con buscador por nombre y categoría. |
| Detalle de caja | Insumos de la familia, buscador, contador, filtro de stock bajo, alta de insumo con la caja precargada, edición y baja de la caja. |
| Recetas | Listado, detalle, alta y edición con ingredientes y foto. |
| Pedidos | Listado, alta con líneas y totales, anulación. |
| Clientes | Listado, alta, edición y baja. |

### Componentes reutilizables

- **`InsumoCard.vue`** — la tarjeta de insumo. La usan Insumos y el detalle de caja, así que son
  literalmente la misma. Recibe `insumo` y emite `editar` / `eliminar`; el menú de tres puntos vive
  adentro.
- **`SearchInput.vue`** — el buscador. Tiene un slot `acciones` para lo que va dentro del campo
  (en Insumos, el botón de filtros), y aplica el padding derecho sólo cuando ese slot trae algo.
- **`AppConfirmDialog.vue`** — confirmación global. Con `severity: 'danger'` cambia el ícono a un
  triángulo y lo pinta de rojo, para las acciones destructivas.
- **`Navbar.vue`** — muestra una flecha de volver cuando la ruta declara `meta.back`. Si se entró
  directo por URL (link compartido o recarga en la PWA) no hay historial, así que en ese caso
  navega al listado que indica esa meta en vez de sacar al usuario de la aplicación.

### Utilidades

- **`utils/general.js`** — formateo compartido: `formatCurrency` (CLP sin decimales), `formatNumber`,
  `formatDate`, `formatDateShort`, `pluralizar`, `limpiarTexto`, `capitalizar`, `textoONull`.
- **`utils/stock.js`** — reglas de dominio: `isLowStock`, `stockConsolidado`, `stockLabel`,
  `contenidoLabel`.

`isLowStock` exige `stock_minimo > 0`. Sin esa condición, todo insumo recién creado (stock 0,
mínimo 0) cumplía `0 <= 0` y aparecía en alerta apenas se guardaba.

### Convenciones de interfaz

- **Mobile primero.** Las grillas de dos columnas dentro de los diálogos se apilan y recién vuelven
  a dos desde `sm:`. Los campos de formulario quedan en 1rem (16px), que es el mínimo para que
  Safari en iOS no haga zoom automático al enfocarlos.
- **Etiquetas** en `text-sm font-medium`; el peso, no el tamaño, es lo que las separa del valor.
- **Los loaders son sólo para la primera carga.** Como el store sobrevive al cambio de ruta, al
  volver a una pantalla los datos ya están en pantalla mientras se revalidan: mostrar el loader
  encima taparía contenido válido. Lo mismo con los errores, que sólo reemplazan la vista si no
  quedó nada viejo que mostrar.
- **Español latinoamericano neutro**, con tuteo.

---

## Pendiente

### Módulo de cajas

Es lo más avanzado del sistema: la API está completa y el detalle de caja también. Lo que falta:

1. **Interfaz para el traspaso masivo.** El endpoint `PATCH /products/caja` está listo y probado,
   pero todavía no hay selección múltiple en el detalle de caja que lo use. Hoy el traspaso se hace
   de a un insumo por vez, editándolo y cambiándole la caja. Pesa más de lo que parece: cuando se
   intenta dar de baja una caja con contenido, el sistema pide "transfiere sus insumos a otra caja"
   y no ofrece ninguna forma de hacerlo en bloque. Con una caja de ocho insumos son ocho pasadas
   por el formulario completo.
2. **Conteo de insumos en las tarjetas del listado.** Cada tarjeta muestra sólo el nombre, así que
   no se puede saber cuántos insumos tiene una caja ni si alguno está bajo mínimo sin entrar a
   revisarla una por una. El dato ya existe en la base; se resuelve agregando un conteo a la
   consulta de `findAll`.

Con esos dos puntos el módulo quedaría prácticamente terminado. El resto es la reactivación, que
probablemente no valga la pena hasta que dar de baja una caja por error sea un problema real.

### General

- **Reactivar una caja o un insumo dado de baja.** Los datos quedan en la base, pero no hay pantalla
  que los liste ni forma de volver a activarlos desde la aplicación.
- **Costo y margen de cada receta.** Es la funcionalidad de mayor valor pendiente: hoy el detalle
  muestra el precio de venta pero no cuánto cuesta producir la receta ni cuánto se gana. El cálculo
  ya está definido en `BD.md:429` como `sum(ri.cantidad * p.ultimo_costo / p.contenido_neto)`.
  Bloqueado por lo mismo que el punto siguiente: sin compras registradas, `ultimo_costo` es null y
  el cálculo da vacío. Al implementarlo hay que descontar del total los ingredientes "al gusto"
  (`cantidad IS NULL`), que la vista ya ignora por como funciona `sum()`, y avisarlo en pantalla.
- **Costo por unidad de contenido** (`ultimo_costo / contenido_neto`), que permitiría comparar qué
  marca conviene. Depende de que `ultimo_costo` tenga datos, y eso se llena al registrar compras.
- **Compras y proveedores.** Sin esto `ultimo_costo` queda siempre en null y el costo de las recetas
  no se puede calcular.
- **Autenticación.** Las dependencias están instaladas (`bcrypt`, `jsonwebtoken`, `cookie-parser`)
  pero no hay login ni middleware; todos los endpoints están abiertos.
- **Convención del código de unidades.** El seed usa códigos limpios (`G`, `KG`, `UN`), pero las
  unidades creadas desde la aplicación quedan con un sufijo aleatorio (`GRAMO_A1B2C3D4`). Conviene
  unificarlo antes de mostrar la abreviatura en pantalla.
- **Sin tests.** No hay pruebas automatizadas en ninguno de los dos paquetes.
