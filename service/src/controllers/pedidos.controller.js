const { PedidosModel } = require('../models/pedidos.model')
const { PedidoZod } = require('../forms/pedidos.forms')

class PedidosController {
  static async getAllPedidos(req, res) {
    try {
      const pedidos = await PedidosModel.findAll(req.query.cliente_id)
      res.json(pedidos)
    } catch (e) {
      res.status(500).json({ message: 'Error al obtener los pedidos' })
    }
  }

  static async getPedidoById(req, res) {
    try {
      const pedido = await PedidosModel.findById(req.params.id)
      if (!pedido) {
        return res.status(404).json({ message: 'Pedido no encontrado' })
      }
      res.json(pedido)
    } catch (e) {
      res.status(500).json({ message: 'Error al obtener el pedido' })
    }
  }

  static async createPedido(req, res) {
    const parsed = PedidoZod.insertPedido(req.body)
    if (!parsed.success) {
      return res.status(400).json({ message: 'Datos invalidos', errors: parsed.error.issues })
    }

    try {
      const pedido = await PedidosModel.create(parsed.data)
      res.status(201).json(pedido)
    } catch (e) {
      if (e.code === 'RECETA_INVALIDA') {
        return res.status(400).json({ message: e.message })
      }
      res.status(500).json({ message: 'Error al crear el pedido' })
    }
  }

  static async updatePedido(req, res) {
    const parsed = PedidoZod.updatePedido({ ...req.body, id: req.params.id })
    if (!parsed.success) {
      return res.status(400).json({ message: 'Datos invalidos', errors: parsed.error.issues })
    }

    try {
      const { id, ...data } = parsed.data
      const pedido = await PedidosModel.update(id, data)

      if (!pedido) {
        // Puede ser que no exista o que ya este anulado: distinguimos para que
        // el mensaje sea util.
        const estado = await PedidosModel.findEstadoCodigo(id)
        if (estado === 'ANULADO') {
          return res.status(409).json({ message: 'No se puede editar un pedido anulado' })
        }
        return res.status(404).json({ message: 'Pedido no encontrado' })
      }

      res.json(pedido)
    } catch (e) {
      if (e.code === 'RECETA_INVALIDA') {
        return res.status(400).json({ message: e.message })
      }
      res.status(500).json({ message: 'Error al actualizar el pedido' })
    }
  }

  // Los pedidos no se borran: se anulan (quedan en el historial del cliente).
  static async anularPedido(req, res) {
    try {
      const pedido = await PedidosModel.anular(req.params.id)

      if (!pedido) {
        const estado = await PedidosModel.findEstadoCodigo(req.params.id)
        if (estado === 'ANULADO') {
          return res.status(409).json({ message: 'El pedido ya estaba anulado' })
        }
        return res.status(404).json({ message: 'Pedido no encontrado' })
      }

      res.json(pedido)
    } catch (e) {
      res.status(500).json({ message: 'Error al anular el pedido' })
    }
  }
}

module.exports = { PedidosController }
