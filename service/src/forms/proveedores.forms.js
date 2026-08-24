const z = require('./base')

class ProveedorZod {
  static base() {
    return z
      .object({
        nombre: z.string().trim().min(1).max(255),
        contacto: z.string().trim().min(1).max(255).nullable().optional(),
        telefono: z.string().trim().min(1).max(50).nullable().optional(),
        email: z.string().trim().email().nullable().optional(),
        ubicacion: z.string().trim().min(1).max(255).nullable().optional(),
        notas: z.string().trim().min(1).nullable().optional(),
      })
      .strict()
  }

  static insertProveedor(body) {
    return ProveedorZod.base().safeParse(body)
  }

  static updateProveedor(body) {
    return ProveedorZod.base()
      .extend({ id: z.coerce.number().int().positive() })
      .safeParse(body)
  }
}

module.exports = { ProveedorZod }