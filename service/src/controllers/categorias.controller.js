const { CategoriasModel } = require('../models/categorias.model')
const { responderError } = require('../utils/errores')

class CategoriasController {
  static async getAllCategorias(req, res) {
    try {
      const categorias = await CategoriasModel.findAll()
      res.json(categorias)
    } catch (e) {
      responderError(res, e, 'obtener las categorias')
    }
  }
}

module.exports = { CategoriasController }
