const { TiposRecetaModel } = require('../models/tiposReceta.model')
const { responderError } = require('../utils/errores')

class TiposRecetaController {
  static async getAllTiposReceta(req, res) {
    try {
      const tipos = await TiposRecetaModel.findAll()
      res.json(tipos)
    } catch (e) {
      responderError(res, e, 'obtener los tipos de receta')
    }
  }
}

module.exports = { TiposRecetaController }
