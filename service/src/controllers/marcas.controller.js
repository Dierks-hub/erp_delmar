const { MarcasModel } = require('../models/marcas.model')

class MarcasController {
  static async getAllMarcas(req, res) {
    try {
      const marcas = await MarcasModel.findAll()
      res.json(marcas)
    } catch (e) {
      res.status(500).json({ message: 'Error al obtener las marcas' })
    }
  }
}

module.exports = { MarcasController }
