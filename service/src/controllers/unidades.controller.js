const { UnidadesModel } = require('../models/unidades.model')

class UnidadesController {
  static async getAllUnidades(req, res) {
    try {
      const unidades = await UnidadesModel.findAll()
      res.json(unidades)
    } catch (e) {
      res.status(500).json({ message: 'Error al obtener las unidades de medida' })
    }
  }
}

module.exports = { UnidadesController }
