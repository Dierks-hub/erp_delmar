const { ComprasModel } = require('../models/compras.model')
const { CompraZod } = require('../forms/compras.forms')
const { responderError } = require('../utils/errores')

class ComprasController {
  static async getAllCompras(req, res) {
    try {
      const compras = await ComprasModel.findAll()
      res.json(compras)
    } catch (e) {
      responderError(res, e, 'obtener las compras')
    }
  }

  static async getCompraById(req, res) {
    try {
      const compra = await ComprasModel.findById(req.params.id)
      if (!compra) {
        return res.status(404).json({ message: 'Compra no encontrada' })
      }
      res.json(compra)
    } catch (e) {
      responderError(res, e, 'obtener la compra')
    }
  }

  static async createCompra(req, res) {
    const parsed = CompraZod.insertCompra(req.body)
    if (!parsed.success) {
      return res.status(400).json({ message: 'Datos invalidos', errors: parsed.error.issues })
    }

    try {
      const compra = await ComprasModel.create(parsed.data)
      res.status(201).json(compra)
    } catch (e) {
      // FK de producto: la linea apunta a un insumo que no existe.
      if (e.code === '23503') {
        return res.status(400).json({ message: 'Alguno de los insumos de la compra no existe' })
      }
      responderError(res, e, 'registrar la compra')
    }
  }

  // Corregir una compra no reescribe el stock: devuelve al inventario lo que
  // entro con las lineas viejas y vuelve a entrar lo nuevo, todo en el kardex.
  static async updateCompra(req, res) {
    const parsed = CompraZod.updateCompra({ ...req.body, id: req.params.id })
    if (!parsed.success) {
      return res.status(400).json({ message: 'Datos invalidos', errors: parsed.error.issues })
    }

    try {
      const { id, ...data } = parsed.data
      const compra = await ComprasModel.update(id, data)

      if (!compra) {
        const estado = await ComprasModel.findEstadoCodigo(id)
        if (estado === 'ANULADA') {
          return res.status(409).json({ message: 'No se puede editar una compra anulada' })
        }
        return res.status(404).json({ message: 'Compra no encontrada' })
      }

      res.json(compra)
    } catch (e) {
      if (e.code === '23503') {
        return res.status(400).json({ message: 'Alguno de los insumos de la compra no existe' })
      }
      responderError(res, e, 'actualizar la compra')
    }
  }
}

module.exports = { ComprasController }