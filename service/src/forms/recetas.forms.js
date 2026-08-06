const z = require('./base')

class RecetaZod {
  static shape() {
    return z
      .object({
        nombre: z.string().trim().min(1).max(255),
        tipo_receta_id: z.coerce.number().int().positive().nullable().optional(),
        tipo_receta_nombre: z.string().trim().min(1).max(255).nullable().optional(),
        porciones: z.coerce.number().positive().nullable().optional(),
        preparacion: z.string().trim().min(1).nullable().optional(),
        precio_venta: z.coerce.number().nonnegative(),
        ingredientes: z
          .array(
            z.object({
              producto_id: z.coerce.number().int().positive(),
              // null = "al gusto": el ingrediente no tiene cantidad medible.
              cantidad: z.coerce.number().positive().nullable().optional(),
              observacion: z.string().trim().min(1).max(255).nullable().optional(),
            }),
          )
          .min(1, 'Agrega al menos un ingrediente'),
      })
      .strict()
  }

  static insertReceta(body) {
    return RecetaZod.shape().safeParse(body)
  }

  static updateReceta(body) {
    return RecetaZod.shape()
      .extend({ id: z.coerce.number().int().positive() })
      .safeParse(body)
  }
}

module.exports = { RecetaZod }
