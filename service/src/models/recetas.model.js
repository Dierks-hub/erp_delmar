const pool = require('../config/pg')
const recetasSql = require('../sql/recetas.sql')
const { usuarioPorDefecto } = require('../config/defaults')
const { slugifyCodigo } = require('../utils/slug')

class RecetasModel {
  static async findAll() {
    const { rows } = await pool.query(recetasSql.findAll)
    return rows
  }

  static async findById(id) {
    const { rows } = await pool.query(recetasSql.findById, [id])
    if (!rows[0]) return null
    const ingredientes = await RecetasModel.#findIngredientes(pool, id)
    return { ...rows[0], ingredientes }
  }

  static async #findIngredientes(client, recetaId) {
    const { rows } = await client.query(recetasSql.findIngredientesByReceta, [recetaId])
    return rows
  }

  static async #resolveTipoRecetaId(client, data) {
    let tipoRecetaId = data.tipo_receta_id ?? null
    if (!tipoRecetaId && data.tipo_receta_nombre) {
      const existing = await client.query(recetasSql.findTipoRecetaByNombre, [
        data.tipo_receta_nombre,
      ])
      if (existing.rows[0]) {
        tipoRecetaId = existing.rows[0].id
      } else {
        const codigo = slugifyCodigo(data.tipo_receta_nombre)
        const result = await client.query(recetasSql.insertTipoReceta, [
          codigo,
          data.tipo_receta_nombre,
        ])
        tipoRecetaId = result.rows[0].id
      }
    }
    return tipoRecetaId
  }

  static async #insertIngredientes(client, recetaId, ingredientes) {
    for (const ingrediente of ingredientes) {
      await client.query(recetasSql.insertIngrediente, [
        recetaId,
        ingrediente.producto_id,
        // null = "al gusto"; la columna acepta NULL desde la migración 002.
        ingrediente.cantidad ?? null,
        ingrediente.observacion ?? null,
      ])
    }
  }

  static async create(data) {
    const client = await pool.connect()
    try {
      await client.query('BEGIN')

      const tipoRecetaId = await RecetasModel.#resolveTipoRecetaId(client, data)

      const recetaResult = await client.query(recetasSql.insert, [
        data.nombre,
        tipoRecetaId,
        data.porciones ?? null,
        data.preparacion ?? null,
        data.precio_venta ?? 0,
        usuarioPorDefecto,
      ])
      const receta = recetaResult.rows[0]

      await RecetasModel.#insertIngredientes(client, receta.id, data.ingredientes)

      await client.query('COMMIT')

      const ingredientes = await RecetasModel.#findIngredientes(pool, receta.id)
      return { ...receta, ingredientes }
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

      const tipoRecetaId = await RecetasModel.#resolveTipoRecetaId(client, data)

      const recetaResult = await client.query(recetasSql.update, [
        id,
        data.nombre,
        tipoRecetaId,
        data.porciones ?? null,
        data.preparacion ?? null,
        data.precio_venta ?? 0,
        usuarioPorDefecto,
      ])
      const receta = recetaResult.rows[0]

      if (!receta) {
        await client.query('ROLLBACK')
        return null
      }

      await client.query(recetasSql.deleteIngredientesByReceta, [id])
      await RecetasModel.#insertIngredientes(client, id, data.ingredientes)

      await client.query('COMMIT')

      const ingredientes = await RecetasModel.#findIngredientes(pool, id)
      return { ...receta, ingredientes }
    } catch (e) {
      await client.query('ROLLBACK')
      throw e
    } finally {
      client.release()
    }
  }

  static async remove(id) {
    const { rows } = await pool.query(recetasSql.softDelete, [id])
    return rows[0]
  }

  static async updateFoto(id, foto) {
    const { rows } = await pool.query(recetasSql.updateFoto, [id, foto])
    return rows[0]
  }
}

module.exports = { RecetasModel }
