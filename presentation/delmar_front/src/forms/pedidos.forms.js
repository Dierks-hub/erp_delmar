import z from './base.js'

function optionalTrimmed(schema) {
  return z.preprocess((val) => (typeof val === 'string' && val.trim() === '' ? undefined : val), schema.optional())
}

export class PedidoZod {
  static base() {
    return z
      .object({
        cliente_id: z.coerce.number().int().positive().nullable().optional(),
        canal_id: z.coerce.number().int().positive().nullable().optional(),
        medio_pago_id: z.coerce.number().int().positive().nullable().optional(),
        estado_id: z.coerce.number().int().positive().nullable().optional(),
        fecha_entrega: z.coerce.date().nullable().optional(),
        descuento: z.coerce.number().nonnegative().default(0),
        notas: optionalTrimmed(z.string().trim()),
      })
      .strict()
  }

  static insertPedido(body) {
    return PedidoZod.base().safeParse(body)
  }
}
