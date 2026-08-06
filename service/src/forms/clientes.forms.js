const z = require('./base')

class ClienteZod {
  static base() {
    return z
      .object({
        rut: z
          .string()
          .trim()
          .regex(/^\d{7,8}-[\dkK]$/, 'Formato de RUT invalido (ej: 12345678-9)')
          .nullable()
          .optional(),
        nombre: z.string().trim().min(1).max(255),
        email: z.string().trim().email().nullable().optional(),
        telefono: z.string().trim().min(1).max(50).nullable().optional(),
        direccion: z.string().trim().min(1).max(255).nullable().optional(),
        notas: z.string().trim().min(1).nullable().optional(),
      })
      .strict()
  }

  static insertCliente(body) {
    return ClienteZod.base().safeParse(body)
  }

  static updateCliente(body) {
    return ClienteZod.base()
      .extend({ id: z.coerce.number().int().positive() })
      .safeParse(body)
  }
}

module.exports = { ClienteZod }
