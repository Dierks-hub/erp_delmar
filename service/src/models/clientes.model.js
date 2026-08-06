const pool = require('../config/pg')
const clientesSql = require('../sql/clientes.sql')

class ClientesModel {
  static async findAll() {
    const { rows } = await pool.query(clientesSql.findAll)
    return rows
  }

  static async findById(id) {
    const { rows } = await pool.query(clientesSql.findById, [id])
    return rows[0]
  }

  static async create(data) {
    const { rows } = await pool.query(clientesSql.insert, [
      data.rut ?? null,
      data.nombre,
      data.email ?? null,
      data.telefono ?? null,
      data.direccion ?? null,
      data.notas ?? null,
    ])
    return rows[0]
  }

  static async update(id, data) {
    const { rows } = await pool.query(clientesSql.update, [
      id,
      data.rut ?? null,
      data.nombre,
      data.email ?? null,
      data.telefono ?? null,
      data.direccion ?? null,
      data.notas ?? null,
    ])
    return rows[0]
  }

  static async remove(id) {
    const { rows } = await pool.query(clientesSql.softDelete, [id])
    return rows[0]
  }
}

module.exports = { ClientesModel }
