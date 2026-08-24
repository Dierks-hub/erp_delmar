# Inicio — pendiente de rehacer

La vista se vació a propósito: se rehace desde cero. Acá queda lo acordado para
retomarlo sin volver a discutirlo.

## Indicadores de esta etapa

Sólo estos tres. Todo lo demás que hoy devuelve el backend queda donde está,
sin borrarse, hasta que se decida si entra.

### 1. Ganancias del mes

Ojo acá, porque son **dos números distintos** y hay que decidir cuál se muestra
(o mostrar los dos, que es lo recomendado):

- **Margen de venta** — ventas menos el costo de los insumos que se consumieron
  en lo vendido. Responde "¿gano plata con lo que vendo?". Es lo que ya calcula
  la vista `v_pedido_ganancia` y lo que devuelve hoy `GET /api/dashboard` en
  `mes.ganancia`. Las compras del mes **no** le afectan: comprar 10 kilos de
  harina no te empobrece, cambias plata por harina.
- **Caja del mes** — lo que entró menos lo que salió en compras. Responde
  "¿cuánta plata me quedó?". Es el que pediste al decir que las compras afectan
  la ganancia. No existe todavía.

Con sólo el primero, un mes en que compraste de más se ve igual de bueno que
uno normal. Con sólo el segundo, un mes en que llenaste la despensa se ve como
un desastre aunque hayas vendido bien. Por eso van los dos.

Para la caja hay que definir además si "lo que entró" es el total de los pedidos
del mes o lo realmente cobrado (`pedido.monto_abonado`). Lo segundo es la caja
de verdad y el dato ya existe.

### 2. Pedidos pendientes

Cantidad de pedidos en estado `PENDIENTE`. Ya lo devuelve el backend en
`pendientes`.

Cuidado con el cambio de significado que trae la migración 005: hoy un pedido
pagado y sin entregar está en `PAGADO` y no se cuenta; después de la migración
ese mismo pedido queda en `PENDIENTE` y sí se cuenta. Es lo correcto —lo que
está pendiente es la entrega—, pero el número va a subir de golpe.

### 3. Total de las órdenes de compra

Suma de `compra.total` del mes. **No existe**: hay que agregar la consulta al
dashboard. Excluir las compras anuladas.

## Lo que hay que arreglar antes de confiar en la ganancia

`v_pedido_ganancia` calcula `total_venta` como la suma de las líneas menos el
descuento, y **no suma `costo_entrega`**, que desde la migración 003 sí forma
parte de `pedido.total`. O sea que hoy la vista y el total del pedido no dicen
lo mismo. Hay que decidir si el despacho cobrado entra como venta (y entonces
corregir la vista) o queda fuera a propósito por ser un servicio y no producto.

## Backend

- `GET /api/dashboard` ya entrega: resumen de hoy, resumen del mes, ganancia del
  mes, pendientes, próximas entregas, últimos pedidos y stock bajo. Todo eso se
  mantiene aunque la vista use sólo una parte.
- Agregado: `mes.compras_cantidad` y `mes.compras_total` (compras del mes, sin
  las anuladas), `mes.cobrado` (suma de `monto_abonado`) y `mes.caja`
  (cobrado − compras), que se calcula en el modelo.
- Pendiente: la serie para el gráfico (ventas por día del mes), en su propio
  endpoint para no engordar el resumen.

Limitación conocida de la caja: `monto_abonado` vive en el pedido, no hay tabla
de pagos con fecha. Un pedido de julio que se cobra en agosto suma a la caja de
julio. Si eso empieza a molestar, hace falta una tabla de pagos.

## Gráficos

Se usa **Chart.js directo**, con un componente wrapper propio. El `Chart` de
PrimeVue queda descartado: desde PrimeVue 5 los gráficos son una funcionalidad
con licencia comercial (junto a Scheduler, TextEditor, Diagram, DataGrid y
Gantt) y sin clave válida la app muestra un banner fijo de licencia inválida.
Como ese componente era sólo un `<canvas>` más `import('chart.js/auto')`, usar
la librería directa no cuesta nada en funcionalidad.

Los datos llegan **ya estructurados como los espera Chart.js** (`labels` y
`datasets`), armados en el controlador y no en la consulta: el SQL devuelve
filas planas y el JS las ordena. Los colores y el estilo no viajan en la
respuesta, se quedan en el front.

Para los indicadores de esta etapa alcanza con tarjetas de números; el gráfico
entra cuando haya una serie que mostrar (ventas por día del mes, o ventas contra
compras mes a mes).