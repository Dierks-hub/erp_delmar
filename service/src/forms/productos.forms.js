const z = require('./base')

class ProductoZod {
  static shape() {
    return z
      .object({
        nombre: z.string().trim().min(1).max(255),
        caja_id: z.coerce.number().int().positive(),
        marca_id: z.coerce.number().int().positive().nullable().optional(),
        marca_nombre: z.string().trim().min(1).max(255).nullable().optional(),
        unidad_medida_id: z.coerce.number().int().positive().nullable().optional(),
        unidad_medida_nombre: z.string().trim().min(1).max(255).nullable().optional(),
        contenido_neto: z.coerce.number().positive(),
        stock_actual: z.coerce.number().nonnegative().optional(),
        stock_minimo: z.coerce.number().nonnegative().optional(),
      })
      .strict()
  }

  static withUnidadRefine(schema) {
    return schema.refine((data) => Boolean(data.unidad_medida_id || data.unidad_medida_nombre), {
      message: 'Debe indicar una unidad de medida',
      path: ['unidad_medida_nombre'],
    })
  }

  static base() {
    return ProductoZod.withUnidadRefine(ProductoZod.shape())
  }

  static insertProducto(body) {
    return ProductoZod.base().safeParse(body)
  }

  static updateProducto(body) {
    const schema = ProductoZod.withUnidadRefine(
      ProductoZod.shape().extend({ id: z.coerce.number().int().positive() }),
    )
    return schema.safeParse(body)
  }

  // Traspaso masivo: sólo se tocan los ids y la caja destino.
  static moverDeCaja(body) {
    return z
      .object({
        ids: z.array(z.coerce.number().int().positive()).min(1),
        caja_id: z.coerce.number().int().positive(),
      })
      .strict()
      .safeParse(body)
  }
}

module.exports = { ProductoZod }
