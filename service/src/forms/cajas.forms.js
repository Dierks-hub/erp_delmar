const z = require('./base')

class CajaZod {
  static base() {
    return z
      .object({
        nombre: z.string().trim().min(1).max(255),
        categoria_id: z.coerce.number().int().positive().nullable().optional(),
        categoria_nombre: z.string().trim().min(1).max(255).nullable().optional(),
        descripcion: z.string().trim().min(1).nullable().optional(),
      })
      .strict()
  }

  static insertCaja(body) {
    return CajaZod.base().safeParse(body)
  }

  static updateCaja(body) {
    return CajaZod.base()
      .extend({ id: z.coerce.number().int().positive() })
      .safeParse(body)
  }

  static deleteCaja(body) {
    return z
      .object({ id: z.coerce.number().int().positive() })
      .strict()
      .safeParse(body)
  }
}

module.exports = { CajaZod }
