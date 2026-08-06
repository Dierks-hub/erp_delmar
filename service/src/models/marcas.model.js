const pool = require('../config/pg')
const marcasSql = require('../sql/marcas.sql')

class MarcasModel {
  static async findAll() {
    const { rows } = await pool.query(marcasSql.findAll)
    return rows
  }
}

module.exports = { MarcasModel }
