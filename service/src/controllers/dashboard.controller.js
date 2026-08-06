const { DashboardModel } = require('../models/dashboard.model')

class DashboardController {
  static async getResumen(req, res) {
    try {
      const resumen = await DashboardModel.findResumen()
      res.json(resumen)
    } catch (e) {
      res.status(500).json({ message: 'Error al obtener el resumen' })
    }
  }
}

module.exports = { DashboardController }
