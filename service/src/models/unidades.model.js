const pool = require('../config/pg')
const unidadesSql = require('../sql/unidades.sql')

class UnidadesModel {
  static async findAll() {
    const { rows } = await pool.query(unidadesSql.findAll)
    return rows
  }
}

module.exports = { UnidadesModel }
