const pool = require('../config/pg')
const authSql = require('../sql/auth.sql')

class AuthModel {
  static async findByEmail(email) {
    const { rows } = await pool.query(authSql.porEmail, [email])
    return rows[0] ?? null
  }

  static async findById(id) {
    const { rows } = await pool.query(authSql.porId, [id])
    return rows[0] ?? null
  }

  // No se espera el resultado en el login: que falle registrar el acceso no es
  // razón para no dejar entrar a nadie.
  static marcarAcceso(id) {
    return pool.query(authSql.marcarAcceso, [id])
  }
}

module.exports = { AuthModel }
