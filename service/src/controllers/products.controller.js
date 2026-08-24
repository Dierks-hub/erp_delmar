const { ProductsModel } = require('../models/products.model')
const { ProductoZod } = require('../forms/productos.forms')
const { responderError } = require('../utils/errores')

// Sin pedidos pendientes que lo comprometan, `stock_reservado` va en null: es la
// diferencia entre "no hay nada reservado" y "queda 0 libre", que como número
// serían el mismo cero.
//
// Los envases salen de una division (200 g de un envase de 770 g), asi que dan
// periodicos. Se redondean para mostrar; el calculo de la vista sigue exacto.
function reservaDe(producto) {
  const reservado = Number(producto.stock_reservado)

  if (!reservado) {
    return { stock_reservado: null, stock_disponible: Number(producto.stock_actual) }
  }

  return {
    stock_reservado: Math.round(reservado * 100) / 100,
    stock_disponible: Math.round(Number(producto.stock_disponible) * 100) / 100,
  }
}

class ProductsController {

  

  // Acepta ?caja_id=X para traer sólo los insumos de una caja.
  static async getAllProducts(req, res) {
    const { caja_id: cajaId } = req.query

    if (cajaId !== undefined && !/^\d+$/.test(cajaId)) {
      return res.status(400).json({ message: 'caja_id invalido' })
    }

    try {
      const products = cajaId
        ? await ProductsModel.findByCaja(cajaId)
        : await ProductsModel.findAll()

      res.json(
        products.map((p) => ({
          id: p.id,
          nombre: p.nombre,
          caja_id: p.caja_id,
          marca_id: p.marca_id,
          marca_nombre: p.marca_nombre,
          unidad_medida_id: p.unidad_medida_id,
          unidad_medida_nombre: p.unidad_medida_nombre,
          contenido_neto: Number(p.contenido_neto),
          stock_actual: Number(p.stock_actual),
          ...reservaDe(p),
          stock_minimo: Number(p.stock_minimo),
        })),
      )
    } catch (e) {
      responderError(res, e, 'obtener los productos')
    }
  }

  static async getProductById(req, res) {
    try {
      const product = await ProductsModel.findById(req.params.id)
      if (!product) {
        return res.status(404).json({ message: 'Insumo no encontrado' })
      }

      res.json({
        id: product.id,
        nombre: product.nombre,
        caja_id: product.caja_id,
        marca_id: product.marca_id,
        marca_nombre: product.marca_nombre,
        unidad_medida_id: product.unidad_medida_id,
        unidad_medida_nombre: product.unidad_medida_nombre,
        contenido_neto: Number(product.contenido_neto),
        stock_actual: Number(product.stock_actual),
        ...reservaDe(product),
        stock_minimo: Number(product.stock_minimo),
        ultimo_costo: product.ultimo_costo == null ? null : Number(product.ultimo_costo),
        created_at: product.created_at,
        updated_at: product.updated_at,
      })
    } catch (e) {
      responderError(res, e, 'obtener el insumo')
    }
  }

  static async createProduct(req, res) {
    const parsed = ProductoZod.insertProducto(req.body)
    if (!parsed.success) {
      return res.status(400).json({ message: 'Datos invalidos', errors: parsed.error.issues })
    }

    try {
      const product = await ProductsModel.create(parsed.data)
      res.status(201).json({
        id: product.id,
        nombre: product.nombre,
        caja_id: product.caja_id,
        marca_id: product.marca_id,
        marca_nombre: product.marca_nombre,
        unidad_medida_id: product.unidad_medida_id,
        unidad_medida_nombre: product.unidad_medida_nombre,
        contenido_neto: Number(product.contenido_neto),
        stock_actual: Number(product.stock_actual),
        stock_minimo: Number(product.stock_minimo),
      })
    } catch (e) {
      if (e.code === '23505') {
        return res.status(409).json({ message: 'Ya existe un producto con esos datos' })
      }
      responderError(res, e, 'crear el producto')
    }
  }

  static async updateProduct(req, res) {
    const parsed = ProductoZod.updateProducto({ ...req.body, id: req.params.id })
    if (!parsed.success) {
      return res.status(400).json({ message: 'Datos invalidos', errors: parsed.error.issues })
    }

    try {
      const { id, ...data } = parsed.data
      const product = await ProductsModel.update(id, data)
      if (!product) {
        return res.status(404).json({ message: 'Insumo no encontrado' })
      }

      res.json({
        id: product.id,
        nombre: product.nombre,
        caja_id: product.caja_id,
        marca_id: product.marca_id,
        marca_nombre: product.marca_nombre,
        unidad_medida_id: product.unidad_medida_id,
        unidad_medida_nombre: product.unidad_medida_nombre,
        contenido_neto: Number(product.contenido_neto),
        stock_actual: Number(product.stock_actual),
        stock_minimo: Number(product.stock_minimo),
      })
    } catch (e) {
      if (e.code === '23505') {
        return res.status(409).json({ message: 'Ya existe un producto con esos datos' })
      }
      responderError(res, e, 'actualizar el insumo')
    }
  }

  // Traspaso masivo de insumos a otra caja.
  static async moveProductsToCaja(req, res) {
    const parsed = ProductoZod.moverDeCaja(req.body)
    if (!parsed.success) {
      return res.status(400).json({ message: 'Datos invalidos', errors: parsed.error.issues })
    }

    try {
      const { ids, caja_id: cajaId } = parsed.data
      const { conflictos, movidos } = await ProductsModel.moverDeCaja(ids, cajaId)

      if (conflictos) {
        return res.status(409).json({
          message: 'La caja destino ya tiene un insumo con la misma marca y presentacion',
          conflictos: conflictos.map((c) => ({
            id: c.id,
            nombre: c.nombre,
            marca_nombre: c.marca_nombre,
            contenido_neto: Number(c.contenido_neto),
            unidad_medida_nombre: c.unidad_medida_nombre,
          })),
        })
      }

      res.json({ movidos })
    } catch (e) {
      if (e.code === '23503') {
        return res.status(404).json({ message: 'La caja destino no existe' })
      }
      responderError(res, e, 'mover los insumos')
    }
  }

  static async deleteProduct(req, res) {
    try {
      const product = await ProductsModel.remove(req.params.id)
      if (!product) {
        return res.status(404).json({ message: 'Insumo no encontrado' })
      }
      res.status(204).send()
    } catch (e) {
      responderError(res, e, 'eliminar el insumo')
    }
  }
}

module.exports = { ProductsController }