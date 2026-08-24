const { UnidadesModel } = require('../models/unidades.model')
const { responderError } = require('../utils/errores')

class UnidadesController {
  static async getAllUnidades(req, res) {
    try {
      const unidades = await UnidadesModel.findAll()
      res.json(unidades)
    } catch (e) {
      responderError(res, e, 'obtener las unidades de medida')
    }
  }
}

module.exports = { UnidadesController }
