const { ProductsModel } = require('../models/products.model')

class ProductsController {
  static async getAllProducts(req, res) {
    try {
      const products = await ProductsModel.findAll()
      res.json(products)
    } catch (e) {
      res.status(500).json({ message: 'Error al obtener los productos' })
    }
  }
}

module.exports = { ProductsController }
