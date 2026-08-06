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
        estado_id: idOpcional,
        canal_id: idOpcional,
        medio_pago_id: idOpcional,
        fecha_entrega: optionalTrimmed(z.coerce.date()),
        descuento: z.coerce.number().nonnegative().default(0),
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
}

module.exports = { PedidoZod }
