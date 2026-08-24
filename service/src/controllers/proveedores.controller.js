const { ProveedoresModel } = require('../models/proveedores.model')
const { ProveedorZod } = require('../forms/proveedores.forms')
const { responderError } = require('../utils/errores')

class ProveedoresController {
  static async getAllProveedores(req, res) {
    try {
      const proveedores = await ProveedoresModel.findAll()
      res.json(proveedores)
    } catch (e) {
      responderError(res, e, 'obtener los proveedores')
    }
  }

  static async getProveedorById(req, res) {
    try {
      const proveedor = await ProveedoresModel.findById(req.params.id)
      if (!proveedor) {
        return res.status(404).json({ message: 'Proveedor no encontrado' })
      }
      res.json(proveedor)
    } catch (e) {
      responderError(res, e, 'obtener el proveedor')
    }
  }

  static async createProveedor(req, res) {
    const parsed = ProveedorZod.insertProveedor(req.body)
    if (!parsed.success) {
      return res.status(400).json({ message: 'Datos invalidos', errors: parsed.error.issues })
    }

    try {
      const proveedor = await ProveedoresModel.create(parsed.data)
      res.status(201).json(proveedor)
    } catch (e) {
      // nombre es UNIQUE: dos proveedores con el mismo nombre serian el mismo.
      if (e.code === '23505') {
        return res.status(409).json({ message: 'Ya existe un proveedor con ese nombre' })
      }
      responderError(res, e, 'crear el proveedor')
    }
  }

  static async updateProveedor(req, res) {
    const parsed = ProveedorZod.updateProveedor({ ...req.body, id: req.params.id })
    if (!parsed.success) {
      return res.status(400).json({ message: 'Datos invalidos', errors: parsed.error.issues })
    }

    try {
      const { id, ...data } = parsed.data
      const proveedor = await ProveedoresModel.update(id, data)
      if (!proveedor) {
        return res.status(404).json({ message: 'Proveedor no encontrado' })
      }
      res.json(proveedor)
    } catch (e) {
      if (e.code === '23505') {
        return res.status(409).json({ message: 'Ya existe un proveedor con ese nombre' })
      }
      responderError(res, e, 'actualizar el proveedor')
    }
  }

  static async deleteProveedor(req, res) {
    try {
      const proveedor = await ProveedoresModel.softDelete(req.params.id)
      if (!proveedor) {
        return res.status(404).json({ message: 'Proveedor no encontrado' })
      }
      res.status(204).end()
    } catch (e) {
      responderError(res, e, 'eliminar el proveedor')
    }
  }
}

module.exports = { ProveedoresController }