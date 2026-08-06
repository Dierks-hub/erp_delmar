const { CajasModel } = require('../models/cajas.model')
const { CajaZod } = require('../forms/cajas.forms')

class CajasController {
  static async getAllCajas(req, res) {
    try {
      const cajas = await CajasModel.findAll()
      res.json(cajas)
    } catch (e) {
      res.status(500).json({ message: 'Error al obtener las cajas' })
    }
  }

  static async getCajaById(req, res) {
    try {
      const caja = await CajasModel.findById(req.params.id)
      if (!caja) {
        return res.status(404).json({ message: 'Caja no encontrada' })
      }
      res.json(caja)
    } catch (e) {
      res.status(500).json({ message: 'Error al obtener la caja' })
    }
  }

  static async createCaja(req, res) {
    const parsed = CajaZod.insertCaja(req.body)
    if (!parsed.success) {
      return res.status(400).json({ message: 'Datos invalidos', errors: parsed.error.issues })
    }

    try {
      const caja = await CajasModel.create(parsed.data)
      res.status(201).json(caja)
    } catch (e) {
      if (e.code === '23505') {
        return res.status(409).json({ message: 'Ya existe una caja con ese nombre' })
      }
      res.status(500).json({ message: 'Error al crear la caja' })
    }
  }

  static async updateCaja(req, res) {
    const parsed = CajaZod.updateCaja({ ...req.body, id: req.params.id })
    if (!parsed.success) {
      return res.status(400).json({ message: 'Datos invalidos', errors: parsed.error.issues })
    }

    try {
      const { id, ...data } = parsed.data
      const caja = await CajasModel.update(id, data)
      if (!caja) {
        return res.status(404).json({ message: 'Caja no encontrada' })
      }
      res.json(caja)
    } catch (e) {
      if (e.code === '23505') {
        return res.status(409).json({ message: 'Ya existe una caja con ese nombre' })
      }
      res.status(500).json({ message: 'Error al actualizar la caja' })
    }
  }

  // Baja lógica. Se rechaza mientras la caja tenga insumos: dejarlos sin caja
  // visible los volvería inencontrables desde el listado de Stock.
  static async deleteCaja(req, res) {
    try {
      const { insumos, caja } = await CajasModel.remove(req.params.id)

      if (insumos) {
        return res.status(409).json({
          message: 'Para dar de baja la caja, primero transfiere sus insumos a otra caja o elimínalos.',
          insumos,
        })
      }

      if (!caja) {
        return res.status(404).json({ message: 'Caja no encontrada' })
      }

      res.status(204).send()
    } catch (e) {
      res.status(500).json({ message: 'Error al eliminar la caja' })
    }
  }
}

module.exports = { CajasController }
