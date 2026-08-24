import z from './base.js'

function optionalTrimmed(schema) {
  return z.preprocess((val) => (typeof val === 'string' && val.trim() === '' ? undefined : val), schema.optional())
}

export class CompraZod {
  static base() {
    return z
      .object({
        // Id si se eligió del catálogo, texto si se escribió uno nuevo.
        proveedor: z.union([z.coerce.number().int().positive(), z.string().trim().min(1)]),
        fecha_compra: z.coerce.date().nullable().optional(),
        notas: optionalTrimmed(z.string().trim()),
      })
      .strict()
  }
}
