const { MarcasModel } = require('../models/marcas.model')
const { responderError } = require('../utils/errores')

class MarcasController {
  static async getAllMarcas(req, res) {
    try {
      const marcas = await MarcasModel.findAll()
      res.json(marcas)
    } catch (e) {
      responderError(res, e, 'obtener las marcas')
    }
  }
}

module.exports = { MarcasController }
