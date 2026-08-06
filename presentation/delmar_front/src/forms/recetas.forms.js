import z from './base.js'

function optionalTrimmed(schema) {
  return z.preprocess((val) => (typeof val === 'string' && val.trim() === '' ? undefined : val), schema.optional())
}

export class RecetaZod {
  static base() {
    return z
      .object({
        nombre: z.string().trim().min(1).max(255),
        tipo_receta: z
          .union([z.number().int().positive(), z.string().trim().min(1).max(255)])
          .nullable()
          .optional(),
        porciones: z.coerce.number().positive().nullable().optional(),
        preparacion: optionalTrimmed(z.string().trim()),
        precio_venta: z.coerce.number().nonnegative(),
      })
      .strict()
  }

  static insertReceta(body) {
    return RecetaZod.base().safeParse(body)
  }
}
