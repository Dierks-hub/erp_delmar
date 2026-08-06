const pool = require('../config/pg')
const productsSql = require('../sql/products.sql')
const { slugifyCodigo } = require('../utils/slug')

class ProductsModel {
  static async findAll() {
    const { rows } = await pool.query(productsSql.findAll)
    return rows
  }

  static async findById(id) {
    const { rows } = await pool.query(productsSql.findById, [id])
    return rows[0]
  }

  static async findByCaja(cajaId) {
    const { rows } = await pool.query(productsSql.findByCaja, [cajaId])
    return rows
  }

  static async #resolveMarcaId(client, data) {
    let marcaId = data.marca_id ?? null
    if (!marcaId && data.marca_nombre) {
      const existing = await client.query(productsSql.findMarcaByNombre, [data.marca_nombre])
      if (existing.rows[0]) {
        marcaId = existing.rows[0].id
      } else {
        const marcaResult = await client.query(productsSql.insertMarca, [data.marca_nombre])
        marcaId = marcaResult.rows[0].id
      }
    }
    return marcaId
  }

  static async #resolveUnidadMedidaId(client, data) {
    let unidadMedidaId = data.unidad_medida_id ?? null
    if (!unidadMedidaId && data.unidad_medida_nombre) {
      const existing = await client.query(productsSql.findUnidadMedidaByNombre, [
        data.unidad_medida_nombre,
      ])
      if (existing.rows[0]) {
        unidadMedidaId = existing.rows[0].id
      } else {
        const codigo = slugifyCodigo(data.unidad_medida_nombre)
        const unidadResult = await client.query(productsSql.insertUnidadMedida, [
          codigo,
          data.unidad_medida_nombre,
        ])
        unidadMedidaId = unidadResult.rows[0].id
      }
    }
    return unidadMedidaId
  }

  static async create(data) {
    const client = await pool.connect()
    try {
      await client.query('BEGIN')

      const marcaId = await ProductsModel.#resolveMarcaId(client, data)
      const unidadMedidaId = await ProductsModel.#resolveUnidadMedidaId(client, data)

      const productResult = await client.query(productsSql.insert, [
        data.caja_id,
        marcaId,
        data.nombre,
        data.contenido_neto,
        unidadMedidaId,
        data.stock_actual ?? 0,
        data.stock_minimo ?? 0,
      ])

      await client.query('COMMIT')
      return productResult.rows[0]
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

      const marcaId = await ProductsModel.#resolveMarcaId(client, data)
      const unidadMedidaId = await ProductsModel.#resolveUnidadMedidaId(client, data)

      const productResult = await client.query(productsSql.update, [
        id,
        data.caja_id,
        marcaId,
        data.nombre,
        data.contenido_neto,
        unidadMedidaId,
        data.stock_actual ?? 0,
        data.stock_minimo ?? 0,
      ])

      await client.query('COMMIT')
      return productResult.rows[0]
    } catch (e) {
      await client.query('ROLLBACK')
      throw e
    } finally {
      client.release()
    }
  }
  // Devuelve { conflictos } si alguno choca en la caja destino, o { movidos }
  // si se movieron todos. Es todo o nada: mover la mitad dejaría al usuario sin
  // saber qué quedó dónde.
  static async moverDeCaja(ids, cajaId) {
    const client = await pool.connect()
    try {
      await client.query('BEGIN')

      const conflictos = await client.query(productsSql.findConflictosDeCaja, [ids, cajaId])
      if (conflictos.rows.length) {
        await client.query('ROLLBACK')
        return { conflictos: conflictos.rows }
      }

      const { rows } = await client.query(productsSql.moverDeCaja, [ids, cajaId])

      await client.query('COMMIT')
      return { movidos: rows.map((row) => row.id) }
    } catch (e) {
      await client.query('ROLLBACK')
      throw e
    } finally {
      client.release()
    }
  }

  static async remove(id) {
    const { rows } = await pool.query(productsSql.softDelete, [id])
    return rows[0]
  }
}

module.exports = { ProductsModel }
