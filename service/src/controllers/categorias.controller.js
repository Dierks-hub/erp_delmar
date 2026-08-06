const { CategoriasModel } = require('../models/categorias.model')

class CategoriasController {
  static async getAllCategorias(req, res) {
    try {
      const categorias = await CategoriasModel.findAll()
      res.json(categorias)
    } catch (e) {
      res.status(500).json({ message: 'Error al obtener las categorias' })
    }
  }
}

module.exports = { CategoriasController }
