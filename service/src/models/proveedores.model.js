const pool = require('../config/pg')
const proveedoresSql = require('../sql/proveedores.sql')
const { usuarioPorDefecto } = require('../config/defaults')

class ProveedoresModel {
  static async findAll() {
    const { rows } = await pool.query(proveedoresSql.findAll)
    return rows
  }

  static async findById(id) {
    const { rows } = await pool.query(proveedoresSql.findById, [id])
    return rows[0] ?? null
  }

  // Reutilizable dentro de una transaccion: el registro de una compra crea el
  // proveedor sobre la marcha cuando llega por nombre.
  static async findOrCreate(client, nombre) {
    const existente = await client.query(proveedoresSql.findByNombre, [nombre])
    if (existente.rows[0]) return existente.rows[0]

    const { rows } = await client.query(proveedoresSql.insert, [
      nombre,
      null,
      null,
      null,
      null,
      null,
      usuarioPorDefecto,
    ])
    return rows[0]
  }

  static async create(data) {
    const { rows } = await pool.query(proveedoresSql.insert, [
      data.nombre,
      data.contacto ?? null,
      data.telefono ?? null,
      data.email ?? null,
      data.ubicacion ?? null,
      data.notas ?? null,
      usuarioPorDefecto,
    ])
    return rows[0]
  }

  static async update(id, data) {
    const { rows } = await pool.query(proveedoresSql.update, [
      id,
      data.nombre,
      data.contacto ?? null,
      data.telefono ?? null,
      data.email ?? null,
      data.ubicacion ?? null,
      data.notas ?? null,
    ])
    return rows[0] ?? null
  }

  static async softDelete(id) {
    const { rows } = await pool.query(proveedoresSql.softDelete, [id])
    return rows[0] ?? null
  }
}

module.exports = { ProveedoresModel }