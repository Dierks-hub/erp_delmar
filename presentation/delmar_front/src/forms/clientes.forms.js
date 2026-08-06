import z from './base.js'

function optionalTrimmed(schema) {
  return z.preprocess((val) => (typeof val === 'string' && val.trim() === '' ? undefined : val), schema.optional())
}

export class ClienteZod {
  static base() {
    return z
      .object({
        rut: optionalTrimmed(
          z
            .string()
            .trim()
            .regex(/^\d{7,8}-[\dkK]$/, 'Formato de RUT inválido (ej: 12345678-9)'),
        ),
        nombre: z.string().trim().min(1).max(255),
        email: optionalTrimmed(z.string().trim().email()),
        telefono: optionalTrimmed(z.string().trim().max(50)),
        direccion: optionalTrimmed(z.string().trim().max(255)),
        notas: optionalTrimmed(z.string().trim()),
      })
      .strict()
  }

  static insertCliente(body) {
    return ClienteZod.base().safeParse(body)
  }
}
