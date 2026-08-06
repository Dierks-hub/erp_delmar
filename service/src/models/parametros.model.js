const pool = require('../config/pg')
const parametrosSql = require('../sql/parametros.sql')

class ParametrosModel {
  static async existsTipo(codigo) {
    const { rows } = await pool.query(parametrosSql.findTipoByCodigo, [codigo])
    return Boolean(rows[0])
  }

  static async findByTipo(codigo) {
    const { rows } = await pool.query(parametrosSql.findByTipo, [codigo])
    return rows
  }
}

module.exports = { ParametrosModel }
