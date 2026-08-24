const z = require('./base')

class CompraZod {
  static shape() {
    return z
      .object({
        // El proveedor puede venir elegido del catalogo o escrito a mano: en el
        // segundo caso se crea al registrar la compra, igual que las marcas.
        proveedor_id: z.coerce.number().int().positive().nullable().optional(),
        proveedor_nombre: z.string().trim().min(1).max(255).nullable().optional(),
        estado_id: z.coerce.number().int().positive().nullable().optional(),
        fecha_compra: z.coerce.date().nullable().optional(),
        notas: z.string().trim().min(1).nullable().optional(),
        detalles: z
          .array(
            z.object({
              producto_id: z.coerce.number().int().positive(),
              // En ENVASES del producto, no en su contenido: 3 paquetes de
              // mantequilla, no 750 gramos.
              cantidad: z.coerce.number().positive(),
              // Lo que costo el envase en ESTA compra. Puede ser 0 (un regalo,
              // una muestra), pero no negativo.
              costo_unitario: z.coerce.number().nonnegative(),
            }),
          )
          .min(1, 'Agrega al menos un insumo a la compra'),
      })
      .strict()
  }

  // Va aparte del shape porque `refine` devuelve un esquema que ya no es objeto
  // y no se le puede seguir agregando campos.
  static #conProveedor(schema) {
    return schema.refine((data) => data.proveedor_id || data.proveedor_nombre, {
      message: 'Indica a quien se le compro',
      path: ['proveedor_id'],
    })
  }

  static insertCompra(body) {
    return CompraZod.#conProveedor(CompraZod.shape()).safeParse(body)
  }

  static updateCompra(body) {
    const shape = CompraZod.shape().extend({ id: z.coerce.number().int().positive() })
    return CompraZod.#conProveedor(shape).safeParse(body)
  }
}

module.exports = { CompraZod }