const z = require('./base')

// `.optional()` no cubre el string vacio que mandan los inputs sin llenar:
// lo convertimos a undefined antes de validar.
function optionalTrimmed(schema) {
  return z.preprocess(
    (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value),
    schema.nullable().optional(),
  )
}

const idOpcional = z.coerce.number().int().positive().nullable().optional()

class PedidoZod {
  static shape() {
    return z
      .object({
        cliente_id: idOpcional, // null = venta de mostrador
        // `estado_id` no se recibe a proposito: todo pedido nace PENDIENTE y el
        // estado solo se mueve por PATCH /:id/estado, que es donde el stock se
        // descuenta o se devuelve. Ver el comentario de `insert` en pedidos.sql.
        canal_id: idOpcional,
        medio_pago_id: idOpcional,
        fecha_entrega: optionalTrimmed(z.coerce.date()),
        tipo_entrega_id: idOpcional,
        // Se le cobra al cliente, asi que suma al total del pedido.
        costo_entrega: z.coerce.number().nonnegative().default(0),
        // Opcional aca: el retiro en tienda no lleva direccion. Que el despacho
        // si la traiga lo exige el formulario, que es el unico lado donde se
        // sabe si el tipo de entrega elegido es DESPACHO (aca llega el id).
        direccion_entrega: optionalTrimmed(z.string().trim().min(1)),
        descuento: z.coerce.number().nonnegative().default(0),
        // Lo que el cliente ya pago. El estado de pago no se manda: se deriva
        // de este monto contra el total.
        monto_abonado: z.coerce.number().nonnegative().default(0),
        notas: optionalTrimmed(z.string().trim().min(1)),
        detalles: z
          .array(
            z.object({
              receta_id: z.coerce.number().int().positive(),
              cantidad: z.coerce.number().positive(),
              descuento: z.coerce.number().nonnegative().default(0),
            }),
          )
          .min(1, 'Agrega al menos una receta al pedido'),
      })
      .strict()
  }

  static insertPedido(body) {
    return PedidoZod.shape().safeParse(body)
  }

  static updatePedido(body) {
    return PedidoZod.shape()
      .extend({ id: z.coerce.number().int().positive() })
      .safeParse(body)
  }

  // Se manda el codigo y no el id: asi la validacion misma deja fuera cualquier
  // parametro que no sea un estado de pedido. ANULADO no esta en la lista
  // porque anular tiene su endpoint propio, con confirmacion aparte.
  static cambiarEstado(body) {
    return z
      .object({ codigo: z.enum(['PENDIENTE', 'ENTREGADO']) })
      .strict()
      .safeParse(body)
  }

  // Es el total abonado hasta ahora, no un abono suelto: repetir la llamada deja
  // el pedido igual en vez de cobrar dos veces.
  static registrarPago(body) {
    return z
      .object({ monto_abonado: z.coerce.number().nonnegative() })
      .strict()
      .safeParse(body)
  }
}

module.exports = { PedidoZod }
