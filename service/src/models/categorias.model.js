const pool = require('../config/pg')
const categoriasSql = require('../sql/categorias.sql')

class CategoriasModel {
  static async findAll() {
    const { rows } = await pool.query(categoriasSql.findAll)
    return rows
  }
}

module.exports = { CategoriasModel }
