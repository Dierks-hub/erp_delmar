const pool = require('../config/pg')
const cajasSql = require('../sql/cajas.sql')
const { slugifyCodigo } = require('../utils/slug')

class CajasModel {
  static async findAll() {
    const { rows } = await pool.query(cajasSql.findAll)
    return rows
  }

  static async findById(id) {
    const { rows } = await pool.query(cajasSql.findById, [id])
    return rows[0]
  }

  // La categoría puede venir por id (existente) o por nombre (nueva), igual que
  // las marcas de producto.
  static async #resolveCategoriaId(client, data) {
    let categoriaId = data.categoria_id ?? null
    if (categoriaId || !data.categoria_nombre) return categoriaId

    const existing = await client.query(cajasSql.findCategoriaByNombre, [data.categoria_nombre])
    if (existing.rows[0]) return existing.rows[0].id

    const codigo = slugifyCodigo(data.categoria_nombre)
    const categoriaResult = await client.query(cajasSql.insertCategoria, [
      codigo,
      data.categoria_nombre,
    ])
    return categoriaResult.rows[0].id
  }

  static async create(data) {
    const client = await pool.connect()
    try {
      await client.query('BEGIN')

      const categoriaId = await CajasModel.#resolveCategoriaId(client, data)

      const cajaResult = await client.query(cajasSql.insert, [
        data.nombre,
        categoriaId,
        data.descripcion ?? null,
      ])

      await client.query('COMMIT')
      return cajaResult.rows[0]
    } catch (e) {
      await client.query('ROLLBACK')
      throw e
    } finally {
      client.release()
    }
  }

  // Devuelve { insumos } si la caja todavía tiene insumos vigentes (no se da de
  // baja), o { caja } con la que se desactivó.
  static async remove(id) {
    const client = await pool.connect()
    try {
      await client.query('BEGIN')

      const { rows } = await client.query(cajasSql.countInsumos, [id])
      const insumos = rows[0].total

      if (insumos > 0) {
        await client.query('ROLLBACK')
        return { insumos }
      }

      const result = await client.query(cajasSql.softDelete, [id])

      await client.query('COMMIT')
      return { caja: result.rows[0] }
    } catch (e) {
      await client.query('ROLLBACK')
      throw e
    } finally {
      client.release()
    }
  }

  static async update(id, data) {
    const client = await pool.connect()
    try {
      await client.query('BEGIN')

      const categoriaId = await CajasModel.#resolveCategoriaId(client, data)

      const cajaResult = await client.query(cajasSql.update, [
        id,
        data.nombre,
        categoriaId,
        data.descripcion ?? null,
      ])

      await client.query('COMMIT')
      return cajaResult.rows[0]
    } catch (e) {
      await client.query('ROLLBACK')
      throw e
    } finally {
      client.release()
    }
  }
}

module.exports = { CajasModel }
