const pool = require('../config/pg')
const productsSql = require('../sql/products.sql')

class ProductsModel {
  static async findAll() {
    const { rows } = await pool.query(productsSql.findAll)
    return rows
  }
}

module.exports = { ProductsModel }
