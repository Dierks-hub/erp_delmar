const pool = require('../config/pg')
const comprasSql = require('../sql/compras.sql')
const { ProveedoresModel } = require('./proveedores.model')
const { usuarioPorDefecto } = require('../config/defaults')

class ComprasModel {
  static async findAll() {
    const { rows } = await pool.query(comprasSql.findAll)
    return rows
  }

  static async findById(id) {
    const { rows } = await pool.query(comprasSql.findById, [id])
    if (!rows[0]) return null
    const detalles = await ComprasModel.#findDetalles(pool, id)
    return { ...rows[0], detalles }
  }

  static async #findDetalles(client, compraId) {
    const { rows } = await client.query(comprasSql.findDetallesByCompra, [compraId])
    return rows
  }

  static async #resolveProveedorId(client, data) {
    if (data.proveedor_id) return data.proveedor_id
    const proveedor = await ProveedoresModel.findOrCreate(client, data.proveedor_nombre)
    return proveedor.id
  }

  // Cada linea genera su movimiento de entrada. El stock y el ultimo_costo del
  // insumo los actualiza el trigger de movimiento_stock, no esta app.
  static async #insertDetalles(client, compraId, detalles) {
    for (const detalle of detalles) {
      const { rows } = await client.query(comprasSql.insertDetalle, [
        compraId,
        detalle.producto_id,
        detalle.cantidad,
        detalle.costo_unitario,
      ])

      await client.query(comprasSql.insertMovimientoEntrada, [
        detalle.producto_id,
        detalle.cantidad,
        detalle.costo_unitario,
        rows[0].id,
        usuarioPorDefecto,
      ])
    }
  }

  // El stock ya se movio cuando se registro la compra, asi que corregirla no es
  // reescribir lineas: primero se devuelve al inventario todo lo que entro con
  // las viejas, y recien despues entran las nuevas.
  static async #compensarDetalles(client, compraId, detalles) {
    for (const detalle of detalles) {
      await client.query(comprasSql.insertMovimientoCorreccion, [
        detalle.producto_id,
        -Number(detalle.cantidad),
        detalle.id,
        usuarioPorDefecto,
        `Correccion de la compra #${compraId}`,
      ])
    }
  }

  static async #recalcularCostos(client, detalles) {
    const productoIds = [...new Set(detalles.map((detalle) => Number(detalle.producto_id)))]
    if (!productoIds.length) return
    await client.query(comprasSql.recalcularUltimoCosto, [productoIds])
  }

  static async create(data) {
    const client = await pool.connect()
    try {
      await client.query('BEGIN')

      const proveedorId = await ComprasModel.#resolveProveedorId(client, data)

      const compraResult = await client.query(comprasSql.insert, [
        proveedorId,
        data.estado_id ?? null,
        data.fecha_compra ?? null,
        data.notas ?? null,
        usuarioPorDefecto,
      ])
      const compraId = compraResult.rows[0].id

      await ComprasModel.#insertDetalles(client, compraId, data.detalles)
      await client.query(comprasSql.recalcularTotal, [compraId])
      await ComprasModel.#recalcularCostos(client, data.detalles)

      await client.query('COMMIT')

      return ComprasModel.findById(compraId)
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

      const proveedorId = await ComprasModel.#resolveProveedorId(client, data)

      const compraResult = await client.query(comprasSql.update, [
        id,
        proveedorId,
        data.fecha_compra ?? null,
        data.notas ?? null,
        usuarioPorDefecto,
      ])

      // Sin fila: o la compra no existe, o esta anulada y no se toca mas.
      if (!compraResult.rows[0]) {
        await client.query('ROLLBACK')
        return null
      }

      const detallesPrevios = await ComprasModel.#findDetalles(client, id)
      await ComprasModel.#compensarDetalles(client, id, detallesPrevios)

      await client.query(comprasSql.deleteDetallesByCompra, [id])
      await ComprasModel.#insertDetalles(client, id, data.detalles)
      await client.query(comprasSql.recalcularTotal, [id])

      // Tambien los insumos que salieron de la compra: si esa era su ultima
      // compra, su costo tiene que volver al anterior o quedar sin costo.
      await ComprasModel.#recalcularCostos(client, [...detallesPrevios, ...data.detalles])

      await client.query('COMMIT')

      return ComprasModel.findById(id)
    } catch (e) {
      await client.query('ROLLBACK')
      throw e
    } finally {
      client.release()
    }
  }

  static async findEstadoCodigo(id) {
    const { rows } = await pool.query(comprasSql.findEstadoCodigo, [id])
    return rows[0]?.codigo ?? null
  }
}

module.exports = { ComprasModel }