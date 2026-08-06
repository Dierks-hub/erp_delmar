const pool = require('../config/pg')
const pedidosSql = require('../sql/pedidos.sql')
const { usuarioPorDefecto } = require('../config/defaults')

class PedidosModel {
  static async findAll(clienteId) {
    const { rows } = clienteId
      ? await pool.query(pedidosSql.findByCliente, [clienteId])
      : await pool.query(pedidosSql.findAll)
    return rows
  }

  static async findById(id) {
    const { rows } = await pool.query(pedidosSql.findById, [id])
    if (!rows[0]) return null
    const detalles = await PedidosModel.#findDetalles(pool, id)
    return { ...rows[0], detalles }
  }

  static async #findDetalles(client, pedidoId) {
    const { rows } = await client.query(pedidosSql.findDetallesByPedido, [pedidoId])
    return rows
  }

  // Inserta las lineas una por una. Si alguna receta no existe o esta inactiva
  // el INSERT ... SELECT no devuelve fila: cortamos para no guardar un pedido
  // con lineas silenciosamente perdidas.
  static async #insertDetalles(client, pedidoId, detalles) {
    for (const detalle of detalles) {
      const { rows } = await client.query(pedidosSql.insertDetalle, [
        pedidoId,
        detalle.receta_id,
        detalle.cantidad,
        detalle.descuento ?? 0,
      ])
      if (!rows[0]) {
        const error = new Error(`La receta ${detalle.receta_id} no existe o esta inactiva`)
        error.code = 'RECETA_INVALIDA'
        throw error
      }
    }
  }

  static async create(data) {
    const client = await pool.connect()
    try {
      await client.query('BEGIN')

      const pedidoResult = await client.query(pedidosSql.insert, [
        data.cliente_id ?? null,
        usuarioPorDefecto,
        data.estado_id ?? null,
        data.canal_id ?? null,
        data.medio_pago_id ?? null,
        data.fecha_entrega ?? null,
        data.descuento ?? 0,
        data.notas ?? null,
      ])
      const pedidoId = pedidoResult.rows[0].id

      await PedidosModel.#insertDetalles(client, pedidoId, data.detalles)
      await client.query(pedidosSql.recalcularTotal, [pedidoId])

      await client.query('COMMIT')

      return PedidosModel.findById(pedidoId)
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

      const pedidoResult = await client.query(pedidosSql.update, [
        id,
        data.cliente_id ?? null,
        data.estado_id ?? null,
        data.canal_id ?? null,
        data.medio_pago_id ?? null,
        data.fecha_entrega ?? null,
        data.descuento ?? 0,
        data.notas ?? null,
        usuarioPorDefecto,
      ])

      // Sin fila: o el pedido no existe, o ya esta anulado y no se toca mas.
      if (!pedidoResult.rows[0]) {
        await client.query('ROLLBACK')
        return null
      }

      await client.query(pedidosSql.deleteDetallesByPedido, [id])
      await PedidosModel.#insertDetalles(client, id, data.detalles)
      await client.query(pedidosSql.recalcularTotal, [id])

      await client.query('COMMIT')

      return PedidosModel.findById(id)
    } catch (e) {
      await client.query('ROLLBACK')
      throw e
    } finally {
      client.release()
    }
  }

  static async anular(id) {
    const { rows } = await pool.query(pedidosSql.anular, [id, usuarioPorDefecto])
    if (!rows[0]) return null
    return PedidosModel.findById(id)
  }

  static async findEstadoCodigo(id) {
    const { rows } = await pool.query(pedidosSql.findEstadoCodigo, [id])
    return rows[0]?.codigo ?? null
  }
}

module.exports = { PedidosModel }
