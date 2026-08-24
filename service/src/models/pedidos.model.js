const pool = require('../config/pg')
const pedidosSql = require('../sql/pedidos.sql')
const { usuarioPorDefecto } = require('../config/defaults')

// Los faltantes vienen del SQL como una fila por (receta, insumo) y se agrupan
// por receta, que es como se leen: "para esta torta te falta esto y esto".
function agruparFaltantes(filas) {
  const porReceta = new Map()

  for (const fila of filas) {
    if (!porReceta.has(fila.receta)) {
      porReceta.set(fila.receta, { receta: fila.receta, insumos: [] })
    }
    porReceta.get(fila.receta).insumos.push({
      insumo: fila.insumo,
      unidad: fila.unidad,
      falta_en_unidad: Number(fila.falta_en_unidad),
      falta_envases: Number(fila.falta_envases),
    })
  }

  return [...porReceta.values()]
}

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
        data.canal_id ?? null,
        data.medio_pago_id ?? null,
        data.fecha_entrega ?? null,
        data.tipo_entrega_id ?? null,
        data.costo_entrega ?? 0,
        data.direccion_entrega ?? null,
        data.descuento ?? 0,
        data.notas ?? null,
        data.monto_abonado ?? 0,
      ])
      const pedidoId = pedidoResult.rows[0].id

      await PedidosModel.#insertDetalles(client, pedidoId, data.detalles)
      await client.query(pedidosSql.recalcularTotal, [pedidoId])

      // Tomar el pedido no se bloquea por falta de insumos: se encarga hoy y se
      // hornea el viernes, con tiempo de comprar lo que falte. Pero se avisa.
      const faltantes = await PedidosModel.#faltantes(client, pedidosSql.faltantesPorReserva, pedidoId)

      await client.query('COMMIT')

      const pedido = await PedidosModel.findById(pedidoId)
      return { ...pedido, insumos_faltantes: faltantes }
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
        data.canal_id ?? null,
        data.medio_pago_id ?? null,
        data.fecha_entrega ?? null,
        data.tipo_entrega_id ?? null,
        data.costo_entrega ?? 0,
        data.direccion_entrega ?? null,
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

      const faltantes = await PedidosModel.#faltantes(client, pedidosSql.faltantesPorReserva, id)

      await client.query('COMMIT')

      const pedido = await PedidosModel.findById(id)
      return { ...pedido, insumos_faltantes: faltantes }
    } catch (e) {
      await client.query('ROLLBACK')
      throw e
    } finally {
      client.release()
    }
  }

  static async #faltantes(client, consulta, pedidoId) {
    const { rows } = await client.query(consulta, [pedidoId])
    return agruparFaltantes(rows)
  }

  static async #estadoCodigo(client, pedidoId) {
    const { rows } = await client.query(pedidosSql.findEstadoCodigo, [pedidoId])
    return rows[0]?.codigo ?? null
  }

  // Entregar es el momento en que los insumos salen de verdad de la bodega, y
  // por eso es el unico que se bloquea si no alcanzan: dejar el inventario en
  // negativo lo vuelve inservible para decidir que comprar.
  static async cambiarEstado(id, codigo) {
    const client = await pool.connect()
    try {
      await client.query('BEGIN')

      const previo = await PedidosModel.#estadoCodigo(client, id)

      const { rows } = await client.query(pedidosSql.cambiarEstado, [id, codigo, usuarioPorDefecto])
      if (!rows[0]) {
        await client.query('ROLLBACK')
        return null
      }

      // El UPDATE de arriba ya saco al pedido de PENDIENTE, asi que dejo de
      // reservar y su necesidad se compara contra lo que queda libre.
      if (codigo === 'ENTREGADO' && previo !== 'ENTREGADO') {
        const faltantes = await PedidosModel.#faltantes(client, pedidosSql.faltantesParaEntrega, id)

        if (faltantes.length) {
          const error = new Error('No alcanzan los insumos para entregar el pedido')
          error.code = 'STOCK_INSUFICIENTE'
          error.faltantes = faltantes
          throw error
        }

        await client.query(pedidosSql.insertarSalidasVenta, [id, usuarioPorDefecto])
      }

      // Devolver un pedido entregado a pendiente reintegra los insumos. Sin
      // esto, volver a entregarlo los descontaria dos veces.
      if (previo === 'ENTREGADO' && codigo !== 'ENTREGADO') {
        await client.query(pedidosSql.revertirSalidasVenta, [id, usuarioPorDefecto])
      }

      await client.query('COMMIT')

      return PedidosModel.findById(id)
    } catch (e) {
      await client.query('ROLLBACK')
      throw e
    } finally {
      client.release()
    }
  }

  static async registrarPago(id, montoAbonado) {
    const { rows } = await pool.query(pedidosSql.registrarPago, [id, montoAbonado, usuarioPorDefecto])
    if (!rows[0]) return null
    return PedidosModel.findById(id)
  }

  // Anular un pedido pendiente libera la reserva sin hacer nada: deja de estar
  // PENDIENTE y sale de la suma. Anular uno ya entregado si tiene trabajo, hay
  // que devolver a la bodega lo que se consumio.
  static async anular(id) {
    const client = await pool.connect()
    try {
      await client.query('BEGIN')

      const previo = await PedidosModel.#estadoCodigo(client, id)

      const { rows } = await client.query(pedidosSql.anular, [id, usuarioPorDefecto])
      if (!rows[0]) {
        await client.query('ROLLBACK')
        return null
      }

      if (previo === 'ENTREGADO') {
        await client.query(pedidosSql.revertirSalidasVenta, [id, usuarioPorDefecto])
      }

      await client.query('COMMIT')

      return PedidosModel.findById(id)
    } catch (e) {
      await client.query('ROLLBACK')
      throw e
    } finally {
      client.release()
    }
  }

  static async findEstadoCodigo(id) {
    const { rows } = await pool.query(pedidosSql.findEstadoCodigo, [id])
    return rows[0]?.codigo ?? null
  }
}

module.exports = { PedidosModel }
