const pool = require('../config/pg')
const tiposRecetaSql = require('../sql/tiposReceta.sql')

class TiposRecetaModel {
  static async findAll() {
    const { rows } = await pool.query(tiposRecetaSql.findAll)
    return rows
  }
}

module.exports = { TiposRecetaModel }
