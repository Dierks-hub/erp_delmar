# Estado del proyecto

Resumen de lo que está implementado y funcionando. Para la descripción del negocio ver `README.md`,
para el esquema de base de datos `service/BD.md`, para comandos y estructura `CLAUDE.md`, y para el
recorrido de pruebas manuales `QA.md`.

Última actualización: 14 de agosto de 2026.

---

## Backend (`service/`)

API Express sobre PostgreSQL (`pg`). Todas las rutas cuelgan de `/api` (ver `src/router/index.js`).
La organización es la misma en todos los módulos: `router → controller → model → sql`.

### Autenticación — `/api/auth`

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/auth/login` | Valida credenciales y deja la sesión en una cookie. |
| POST | `/auth/logout` | Borra la cookie. |
| GET | `/auth/yo` | Devuelve el usuario de la sesión actual. Protegida. |

- **La sesión viaja en una cookie `httpOnly`** (`delmar_sesion`) con un JWT firmado. El front no
  puede leerla, así que la única forma de saber si sigue viva es preguntarle al backend: eso hace
  `/auth/yo`, que el guard del router llama una vez antes de la primera navegación.
- **El middleware `requireAuth` se aplica una sola vez**, sobre `/api` completo y después de montar
  `/api/auth`. Ponerlo router por router serían catorce lugares donde olvidarlo, y el que se olvide
  no falla: simplemente queda abierto.
- `requireAuth` sólo verifica la firma del token y deja el id en `req.usuarioId`; no consulta la
  base en cada request.
- **Lo que se devuelve del usuario se arma a mano** (`id`, `nombre`, `email`, `rol`) en vez de hacer
  spread de la fila, para que agregar una columna sensible mañana no la filtre sola.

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
- **El listado trae el stock reservado y el disponible**, no sólo el físico (ver más abajo).

### Stock reservado y consumo de insumos

Es la pieza más delicada del sistema y la que más conviene entender antes de tocar pedidos. La
agrega la migración `007_stock_reservado.sql`.

- **Lo reservado se calcula, no se guarda.** `v_stock_reservado` suma lo que piden las recetas de
  todos los pedidos en estado `PENDIENTE`. Con una columna `stock_reservado` habría que acordarse de
  liberarla al editar, anular o entregar; calculándola, esas tres operaciones liberan solas.
- **El stock físico no se toca al reservar.** `producto.stock_actual` sigue siendo lo que hay en la
  bodega; lo reservado es una promesa. El disponible es la resta de los dos y **puede quedar
  negativo**: significa que hay pedidos tomados que no alcanzan a producirse con lo que hay.
- **Los ingredientes "al gusto"** (`receta_ingrediente.cantidad IS NULL`) no reservan nada.
- El controlador devuelve `stock_reservado: null` cuando no hay nada comprometido, para distinguirlo
  de "quedan 0 libres", que como número serían el mismo cero. Los envases salen de una división
  (200 g de un envase de 770 g), así que se redondean a dos decimales para mostrar; el cálculo de la
  vista sigue exacto.

### Pedidos — `/api/pedidos`

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/pedidos` | Listado. |
| GET | `/pedidos/:id` | Detalle con líneas. |
| POST | `/pedidos` | Alta. Devuelve `insumos_faltantes` si no alcanzan. |
| PUT | `/pedidos/:id` | Edición. Reemplaza las líneas y recalcula el total. |
| PATCH | `/pedidos/:id/estado` | Cambio de estado. Es el que mueve el inventario. |
| PATCH | `/pedidos/:id/pago` | Registra el monto abonado. |
| PATCH | `/pedidos/:id/anular` | Anulación. |

El ciclo de vida del inventario está repartido así:

- **Tomar un pedido no se bloquea por falta de insumos.** Se encarga hoy y se hornea el viernes, con
  tiempo de comprar lo que falte. Pero la respuesta trae `insumos_faltantes` para avisarlo.
- **Entregar es el único momento que sí se bloquea**: es cuando los insumos salen de verdad de la
  bodega, y dejar el inventario en negativo lo vuelve inservible para decidir qué comprar. Si no
  alcanzan, responde con la lista de faltantes y no cambia nada.
- **Devolver un pedido entregado a pendiente reintegra los insumos.** Sin eso, volver a entregarlo
  los descontaría dos veces.
- **Anular un pendiente no hace nada con el stock**: deja de estar `PENDIENTE` y sale solo de la
  suma de reservas. Anular uno ya entregado sí devuelve a bodega lo que se consumió.
- **El estado de pago no es un estado del pedido**, se deriva del par `(monto_abonado, total)`:
  0 es sin pagar, menor al total es abonado, igual o mayor es pagado. `estado_id` habla sólo de la
  entrega. Antes los dos vivían en la misma columna y marcar `ENTREGADO` borraba que estaba pagado.

### Compras y proveedores — `/api/compras`, `/api/proveedores`

Compras tiene alta, edición, listado y detalle; proveedores, CRUD completo. El proveedor se puede
crear escribiendo su nombre, igual que las marcas.

- **La compra es el origen del historial de costos.** Cada línea genera su movimiento de entrada, y
  el `stock_actual` y el `ultimo_costo` del insumo los actualiza el trigger de `movimiento_stock`,
  no la aplicación.
- **Corregir una compra no es reescribir líneas.** Como el stock ya se movió, primero se devuelve al
  inventario todo lo que entró con las líneas viejas y recién después entran las nuevas. Después se
  recalcula el `ultimo_costo` de los insumos de ambas listas: si esa era su última compra, su costo
  tiene que volver al anterior o quedar sin costo.
- `ultimo_costo` sólo se toca en entradas con costo informado, así que una merma o una venta jamás
  altera el costo de referencia.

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

### Dashboard — `/api/dashboard`

`GET /dashboard` devuelve el resumen y los pedidos por estado; `GET /dashboard/series`, las series
de los gráficos (ventas de los últimos 7 días y ganancia, ventas, insumos y despacho de los últimos
6 meses).

- **Las series se completan en el servidor.** La consulta sólo devuelve los días con movimiento, y
  un gráfico que salta del 3 al 7 dibuja esos dos puntos como si fueran consecutivos: la línea
  miente. El controlador genera el rango completo y cruza las filas contra él.
- **Todo lo que arma fechas declara la zona del negocio** (`TZ_NEGOCIO`, por defecto
  `America/Santiago`). Sin eso se usaría la del proceso, que en el servidor es UTC, y no coincidiría
  con los días que devuelve el SQL. El "hoy" se ancla al mediodía UTC, porque desde ahí ningún huso
  ni cambio de horario de verano corre el día al restar días o meses.

### Otros módulos

- `/api/clientes` — CRUD completo.
- `/api/marcas`, `/api/unidades-medida`, `/api/categorias`, `/api/tipos-receta`, `/api/parametros` —
  sólo lectura, para poblar los selectores.

### Cambios de base de datos

Los ejecuta el usuario desde DBeaver. Los `.sql` numerados viven en `service/migrations/`, con su
propio README y una tabla de qué se aplicó y cuándo.

---

## Frontend (`presentation/delmar_front/`)

Vue 3 con `<script setup>`, Pinia, Vue Router y PrimeVue. Autoimport de componentes PrimeVue vía
`unplugin-vue-components`, así que no hace falta importarlos en cada archivo. Está configurado como
PWA (`vite-plugin-pwa`).

### Pantallas

| Pantalla | Estado |
|---|---|
| Login | Correo y contraseña, con validación por zod. |
| Inicio | Métricas, gráficos (ventas, ganancia, pedidos por estado) y accesos rápidos. |
| Insumos | Listado con buscador (nombre y marca), filtros por caja/marca/stock bajo, stock disponible y reservado, alta, edición y baja. |
| Stock (cajas) | Listado de cajas con buscador por nombre y categoría. |
| Detalle de caja | Insumos de la familia, buscador, contador, filtro de stock bajo, alta de insumo con la caja precargada, edición y baja de la caja. |
| Recetas | Listado, detalle, alta y edición con ingredientes y foto. |
| Pedidos | Listado, alta con líneas y totales, detalle, cambio de estado, registro de pago y anulación. |
| Compras | Listado y alta con proveedor y líneas. |
| Clientes | Listado, alta, edición y baja. |

### Sesión en el front

- **El guard corre antes de la primera navegación** y llama a `verificarSesion()` una sola vez. Sin
  eso, el guard mandaría al login antes de preguntar si había sesión.
- **`volverA` guarda a dónde iba el usuario** cuando lo mandan al login: si abrió el enlace de un
  pedido, termina en ese pedido y no en el inicio.
- **El interceptor de axios centraliza el 401.** Si la sesión vence a mitad de uso, redirige al
  login desde un solo lugar; sin eso cada pantalla mostraría su propio "no se pudo cargar" y nadie
  sabría que hay que volver a entrar. Se excluye `/auth/yo`, cuyo 401 es la respuesta esperada
  cuando no hay sesión.
- Las peticiones van con `withCredentials`, porque axios no manda cookies a otro origen si no se le
  dice.

### Tema claro y oscuro

- **El tema se elige, no se hereda del sistema.** La app tiene superficies oscuras puestas a
  propósito, y eso necesita una decisión explícita. Va en un atributo `data-tema` sobre `<html>`,
  que leen tanto Tailwind (`@custom-variant`) como PrimeVue (`darkModeSelector`).
- **Los colores se usan por rol y no por tono**: `bg-fondo`, `bg-superficie`, `text-tinta`,
  `text-tinta-suave`, `border-borde`. La escala `u-primary-*` está escrita en una sola dirección
  (el 900 es texto, el 50 es fondo), así que al invertir el tema no habría nada que dar vuelta.
  Para componentes nuevos, usar los tokens por rol.
- El oscuro no es el claro invertido: los pasos se eligen uno por uno, y el texto principal no llega
  a blanco puro, que sobre negro vibra.

### Componentes reutilizables

- **`InsumoCard.vue`** — la tarjeta de insumo. La usan Insumos y el detalle de caja, así que son
  literalmente la misma. Recibe `insumo` y emite `editar` / `eliminar`; el menú de tres puntos vive
  adentro. Muestra el disponible y, sólo si hay reservas, la línea "X reservados de Y".
- **`SearchInput.vue`** — el buscador. Tiene un slot `acciones` para lo que va dentro del campo
  (en Insumos, el botón de filtros), y aplica el padding derecho sólo cuando ese slot trae algo.
- **`AppConfirmDialog.vue`** — confirmación global. Con `severity: 'danger'` cambia el ícono a un
  triángulo y lo pinta de rojo, para las acciones destructivas.
- **`Badge.vue`** — etiquetas de dato. Recibe un solo hue y deriva fondo, borde y texto con
  `color-mix`, así que los nueve colores no generan nueve reglas de CSS sino cuatro.
- **`AppChart.vue`** — los gráficos de inicio (Chart.js).
- **`CardSkeleton.vue`** — el esqueleto de carga, con la misma grilla que la lista real para que la
  pantalla no salte al llegar los datos.
- **`Navbar.vue`** — muestra una flecha de volver cuando la ruta declara `meta.back`. Si se entró
  directo por URL (link compartido o recarga en la PWA) no hay historial, así que en ese caso
  navega al listado que indica esa meta en vez de sacar al usuario de la aplicación.
- **`MenuDrawer.vue`** — el menú lateral. Las secciones salen de `meta.grupo` de cada ruta, así que
  agregar una es cuestión de nombrarla en el router. Arriba va la ficha del usuario, abajo las
  preferencias y el cierre de sesión.

### Utilidades

- **`utils/general.js`** — formateo compartido: `formatCurrency` (CLP sin decimales), `formatNumber`,
  `formatDate`, `formatDateShort`, `pluralizar`, `limpiarTexto`, `capitalizar`, `textoONull`.
- **`utils/stock.js`** — reglas de dominio: `isLowStock`, `stockConsolidado`, `stockLabel`,
  `contenidoLabel`, y las de reserva: `hayReserva`, `disponible`, `disponibleLabel`, `reservaLabel`.
- **`utils/pedidos.js`** — `estadoPago` (deriva sin pagar / abonado / pagado del monto abonado) y los
  mapas de color por estado, que van por código y no por nombre: el nombre lo puede editar el
  usuario, el código no.
- **`utils/imagenes.js`** — validación y reducción de fotos antes de subirlas. Reencoda a WebP con
  el lado mayor en 1600px, aplicando la rotación del EXIF; ante cualquier problema devuelve el
  archivo original, porque es preferible subir la foto pesada a que no se pueda subir.
- **`utils/chart.js`**, **`utils/uploads.js`** — configuración de los gráficos y armado de los
  `FormData` de subida.

`isLowStock` exige `stock_minimo > 0`. Sin esa condición, todo insumo recién creado (stock 0,
mínimo 0) cumplía `0 <= 0` y aparecía en alerta apenas se guardaba. Mira el stock **físico**, no el
disponible: un insumo con 15 envases de los cuales 14 están reservados no dispara la alerta.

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
- **El usuario nunca ve jerga de base de datos.** Nada de nombres de tablas, códigos de Postgres ni
  migraciones en pantalla: ese detalle va a la consola del servidor.

---

## Pruebas

- **Front: 47 tests unitarios** con Vitest sobre las funciones puras (`src/__tests__/`): reglas de
  stock y reserva, estado de pago, formateo y validación de imágenes. Se corren con
  `npx vitest run`, o `npm run test:unit` en modo watch.
- **Backend: sin pruebas automatizadas.** No hay runner ni script `test`.
- **`QA.md`** tiene el recorrido manual completo, módulo por módulo, con los casos críticos
  marcados. Es lo que cubre hoy los flujos de pedidos y stock, que son los que más duelen si se
  rompen.

---

## Pendiente

### Auditoría con el usuario real

Las columnas `registrado_por`, `modificado_por` y `usuario_id` se llenan con un id fijo
(`src/config/defaults.js`, `usuarioPorDefecto = 1`), heredado de cuando no había login. Ahora el
middleware ya deja el id de la sesión en `req.usuarioId`: falta hacerlo llegar a los modelos. Hasta
entonces todo el historial dice que lo hizo el usuario 1, y no se puede saber quién tomó un pedido
o corrigió una compra.

### Estado de las migraciones

`service/migrations/README.md` marca varias migraciones como "sin aplicar" aunque el código ya
depende de ellas (las consultas de productos hacen `LEFT JOIN v_stock_reservado`, que viene de la
007). O la tabla quedó atrás o hay ambientes sin actualizar; conviene revisarla y dejarla al día
antes de instalar en otra máquina.

### Módulo de cajas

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

### General

- **Costo y margen de cada receta.** Es la funcionalidad de mayor valor pendiente: el detalle
  muestra el precio de venta pero no cuánto cuesta producir la receta ni cuánto se gana. El cálculo
  está definido en `BD.md:429` como `sum(ri.cantidad * p.ultimo_costo / p.contenido_neto)`. Ya no
  está bloqueado: con el módulo de compras andando, `ultimo_costo` se llena solo. Al implementarlo
  hay que descontar del total los ingredientes "al gusto" (`cantidad IS NULL`), que la vista ya
  ignora por cómo funciona `sum()`, y avisarlo en pantalla.
- **Costo por unidad de contenido** (`ultimo_costo / contenido_neto`), que permitiría comparar qué
  marca conviene.
- **Reactivar una caja o un insumo dado de baja.** Los datos quedan en la base, pero no hay pantalla
  que los liste ni forma de volver a activarlos desde la aplicación.
- **Convención del código de unidades.** El seed usa códigos limpios (`G`, `KG`, `UN`), pero las
  unidades creadas desde la aplicación quedan con un sufijo aleatorio (`GRAMO_A1B2C3D4`). Conviene
  unificarlo antes de mostrar la abreviatura en pantalla.
- **Gestión de usuarios.** Hoy se crean con `service/scripts/hash-password.js`, que imprime el
  INSERT para correr en DBeaver. No hay pantalla de alta, cambio de contraseña ni permisos por rol:
  el rol se guarda y se muestra, pero no restringe nada.
- **Pruebas del backend**, empezando por los flujos de pedidos, que son los que mueven inventario.
- **`src/router/testrouter.js`** sigue montado en `/api/test` devolviendo "Hola mundo".