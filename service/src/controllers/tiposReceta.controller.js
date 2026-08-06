const { TiposRecetaModel } = require('../models/tiposReceta.model')

class TiposRecetaController {
  static async getAllTiposReceta(req, res) {
    try {
      const tipos = await TiposRecetaModel.findAll()
      res.json(tipos)
    } catch (e) {
      res.status(500).json({ message: 'Error al obtener los tipos de receta' })
    }
  }
}

module.exports = { TiposRecetaController }
