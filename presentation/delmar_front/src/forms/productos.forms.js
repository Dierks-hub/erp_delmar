import z from './base.js'

export class ProductoZod {
  static base() {
    return z
      .object({
        nombre: z.string().trim().min(1).max(255),
        caja_id: z.coerce.number().int().positive(),
        marca: z
          .union([z.number().int().positive(), z.string().trim().min(1).max(255)])
          .nullable()
          .optional(),
        unidad_medida: z.union([z.number().int().positive(), z.string().trim().min(1).max(255)]),
        contenido_neto: z.coerce.number().positive(),
        stock_actual: z.coerce.number().nonnegative().optional(),
        stock_minimo: z.coerce.number().nonnegative().optional(),
      })
      .strict()
  }

  static insertProducto(body) {
    return ProductoZod.base().safeParse(body)
  }
}
