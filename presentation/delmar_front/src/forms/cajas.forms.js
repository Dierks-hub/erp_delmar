import z from './base.js'

function optionalTrimmed(schema) {
  return z.preprocess((val) => (typeof val === 'string' && val.trim() === '' ? undefined : val), schema.optional())
}

export class CajaZod {
  static base() {
    return z
      .object({
        nombre: z.string().trim().min(1).max(255),
        categoria: z.union([z.number().int().positive(), z.string().trim().min(1).max(255)]),
        descripcion: optionalTrimmed(z.string().trim()),
      })
      .strict()
  }

  static insertCaja(body) {
    return CajaZod.base().safeParse(body)
  }
}
