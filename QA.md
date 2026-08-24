# Checklist de QA manual

Recorrido de prueba antes de dar por cerrada una versión. Marca cada caso al pasarlo y anota abajo
lo que falle. El orden importa: los módulos de arriba dejan los datos que necesitan los de abajo.

Los casos marcados con **⚠** son los que más duelen si se rompen: tocan stock, dinero o sesión.

- **Fecha del recorrido:**
- **Rama / commit:**
- **Quién probó:**

---

## 0. Preparación

- [ ] Las migraciones de `service/migrations/` están aplicadas en la base que se va a probar.
      En especial `007_stock_reservado.sql`: sin la vista `v_stock_reservado` el listado de insumos
      falla entero.
- [ ] `npm run dev` en `service/` levanta sin errores en consola.
- [ ] `npm run dev` en `presentation/delmar_front/` levanta y la app carga.
- [ ] `npx vitest run` en el front pasa en verde.
- [ ] Hay al menos un usuario creado (`service/scripts/hash-password.js` genera el INSERT).

---

## 1. Sesión

- [Listo] Entrar con correo y contraseña correctos lleva al inicio.
- [Listo] Contraseña incorrecta muestra un mensaje claro y **no** dice nada de tablas ni códigos de BD.
- [ ] Correo inexistente da el mismo mensaje que la contraseña incorrecta (no revela qué correos existen).
- [ ] Correo mal escrito (`hola@`) lo marca el formulario sin llamar al servidor.
- [ ] Campos vacíos muestran "Escribe tu correo" / "Escribe tu contraseña".
- [ ] ⚠ Estando fuera de sesión, abrir directo `/pedidos` redirige al login y **después de entrar
      termina en `/pedidos`**, no en el inicio.
- [ ] Estando dentro, abrir `/auth/login` a mano redirige al inicio.
- [ ] Recargar la página (F5) mantiene la sesión: no vuelve a pedir login.
- [ ] "Cerrar sesión" en el menú lateral saca al login y ya no permite volver atrás con el navegador.
- [ ] La card del menú muestra el nombre y el correo del usuario que entró.

---

## 2. Insumos (`/productos`)

- [ ] Alta de insumo con todos los campos.
- [ ] ⚠ Alta escribiendo una **marca que no existe**: se crea sola y queda seleccionada.
- [ ] ⚠ Alta escribiendo una **unidad de medida que no existe**: idem.
- [ ] Intentar crear dos veces la misma combinación caja + marca + envase da un error entendible
      (no un 500 ni un mensaje de constraint).
- [ ] Edición: cambiar nombre, contenido y stock mínimo se refleja en la card.
- [ ] Edición: cambiar el insumo de caja lo saca del detalle de la caja vieja y lo mete en la nueva.
- [ ] Baja: pide confirmación y el insumo desaparece del listado.
- [ ] Buscador por nombre y por marca.
- [ ] Filtros por caja y por marca, solos y combinados; el contador del botón muestra cuántos hay activos.
- [ ] Filtro "Sólo stock bajo" deja sólo los que tienen el triángulo rojo.
- [ ] "Limpiar filtros" devuelve el listado completo.
- [ ] Un insumo recién creado (stock 0, mínimo 0) **no** aparece como stock bajo.
- [ ] Un insumo con stock igual al mínimo **sí** aparece como stock bajo.

### Stock reservado

- [ ] Un insumo sin pedidos pendientes muestra sólo "N envases", sin segunda línea.
- [ ] ⚠ Con un pedido pendiente que lo usa, la card muestra "N libres" y abajo "X reservados de Y".
- [ ] ⚠ Anular o entregar ese pedido devuelve la card a "N envases" (la reserva se libera sola).
- [ ] ⚠ Si los pedidos pendientes piden más de lo que hay, el disponible sale negativo y en rojo.

---

## 3. Stock / Cajas (`/stock`)

- [ ] Alta de caja, incluyendo categoría escrita a mano (se crea sola).
- [ ] Edición de nombre, categoría y descripción.
- [ ] ⚠ Dar de baja una caja **con insumos** se rechaza con un mensaje que explica qué hacer.
- [ ] Dar de baja una caja vacía funciona.
- [ ] Buscador por nombre y por categoría.
- [ ] Detalle de caja: lista sus insumos, el contador cuadra con lo que se ve.
- [ ] Desde el detalle, "nuevo insumo" abre el formulario con la caja ya elegida.
- [ ] La flecha de volver lleva al listado de cajas.
- [ ] Abrir `/stock/:id` directo en el navegador (sin historial) y tocar volver lleva al listado,
      no saca de la app.

---

## 4. Recetas (`/recetas`)

- [ ] Alta con nombre, porciones, tiempos, precio e ingredientes.
- [ ] ⚠ El selector de ingredientes no ofrece un insumo que ya está en otra línea.
- [ ] Ingrediente "al gusto" (sin cantidad) se guarda y se muestra como tal.
- [ ] Nombre duplicado de otra receta activa da un mensaje que dice que es el nombre.
- [ ] Dar de baja una receta y volver a crear otra con **el mismo nombre** funciona.
- [ ] Foto: subir un JPG grande de celular funciona y queda derecha (no rotada).
- [ ] Foto: un archivo que no sea JPG/PNG/WebP se rechaza con mensaje.
- [ ] Foto: un archivo de más de 5 MB se rechaza con mensaje.
- [ ] Edición: quitar un ingrediente y agregar otro se guarda bien.
- [ ] Detalle: los ingredientes y la foto se ven completos.

---

## 5. Clientes (`/clientes`)

- [ ] Alta, edición y baja.
- [ ] RUT repetido se rechaza con mensaje claro.
- [ ] Buscador.
- [ ] El historial de pedidos del cliente muestra los suyos y sólo los suyos.

---

## 6. Pedidos (`/pedidos`) — el módulo crítico

- [ ] Alta con cliente, varias líneas de receta y cantidades.
- [ ] Alta sin cliente (venta de mostrador).
- [ ] El total suma líneas + costo de entrega − descuento.
- [ ] Retiro en tienda no pide dirección; despacho sí.
- [ ] ⚠ Tomar un pedido **sin insumos suficientes** se permite igual, pero avisa qué falta.
- [ ] ⚠ Al tomarlo, los insumos de sus recetas quedan reservados (ver módulo 2).
- [ ] ⚠ Editar el pedido (subir/bajar cantidades) reajusta la reserva.
- [ ] ⚠ **Entregar** con insumos suficientes descuenta el stock físico de los insumos.
- [ ] ⚠ **Entregar** sin insumos suficientes se **bloquea** con la lista de lo que falta.
- [ ] ⚠ Devolver un pedido entregado a pendiente **reintegra** los insumos (el stock vuelve).
- [ ] ⚠ Entregarlo de nuevo descuenta una sola vez, no dos.
- [ ] ⚠ Anular un pedido **pendiente** libera la reserva y no toca el stock físico.
- [ ] ⚠ Anular un pedido **entregado** devuelve los insumos a bodega.
- [ ] Un pedido anulado no se puede editar.
- [ ] Pago: sin abono figura "Sin pagar" en rojo.
- [ ] Pago: abono parcial figura "Abonado" con el saldo correcto.
- [ ] Pago: abono igual al total figura "Pagado" con saldo 0.
- [ ] Pago: abonar más que el total no muestra saldo negativo.
- [ ] Detalle del pedido: estado, cliente, líneas, totales y notas correctos.
- [ ] Volver del detalle al listado con la flecha.

---

## 7. Compras (`/compras`)

- [ ] Alta con proveedor y varias líneas.
- [ ] ⚠ Al registrarla, el stock de los insumos comprados **sube**.
- [ ] ⚠ El `último costo` de esos insumos se actualiza al precio de esta compra.
- [ ] Una merma o una venta **no** cambia el último costo.

---

## 8. Inicio (`/inicio`)

- [ ] Las métricas cuadran con lo que muestran los listados.
- [ ] Los gráficos se dibujan con colores (no los de fábrica de Chart.js) y se leen en modo oscuro.
- [ ] Los accesos rápidos llevan a donde dicen.

---

## 9. Transversal

### Móvil (el requisito 5 del proyecto)

- [ ] Todo el recorrido anterior, hecho desde el teléfono.
- [ ] Ningún diálogo se corta ni obliga a desplazarse en horizontal.
- [ ] Al enfocar un campo, Safari/iOS **no** hace zoom automático.
- [ ] Los botones se pueden tocar con el dedo sin apuntar.

### Tema oscuro

- [ ] Activarlo desde el menú cambia toda la app de una vez (no queda nada blanco suelto).
- [ ] La elección sobrevive a recargar la página.
- [ ] Los badges, los gráficos y los mensajes de error se siguen leyendo.

### Errores y red

- [ ] Con el backend apagado, cada pantalla muestra un error entendible y no una pantalla en blanco.
- [ ] Ningún mensaje al usuario menciona tablas, columnas, códigos de Postgres ni migraciones.
- [ ] Volver a una pantalla ya visitada muestra los datos viejos mientras revalida, sin loader encima.

### PWA

- [ ] Se puede instalar desde el navegador.
- [ ] Abierta como app, arranca en el inicio y no en blanco.
- [ ] Una URL vieja o mal escrita redirige al inicio.

---

## Bugs encontrados

| # | Módulo | Qué pasó | Pasos para repetirlo | Severidad | Estado |
|---|---|---|---|---|---|
| 1 |  |  |  |  |  |
| 2 |  |  |  |  |  |
| 3 |  |  |  |  |  |