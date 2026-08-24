const { PedidosModel } = require('../models/pedidos.model')
const { PedidoZod } = require('../forms/pedidos.forms')
const { responderError } = require('../utils/errores')

// 'UN' suelto se lee mal ("faltan 4 un de Huevo"), el resto de los codigos
// funcionan tal cual en minuscula.
const unidadLegible = { UN: 'unidades' }

const numero = new Intl.NumberFormat('es-CL', { maximumFractionDigits: 2 })

function unirConY(partes) {
  if (partes.length <= 1) return partes.join('')
  return `${partes.slice(0, -1).join(', ')} y ${partes.at(-1)}`
}

// Un parrafo por receta: que no se pueda producir y, dentro de la misma frase,
// todos sus ingredientes en falta. El front puede armar el suyo desde
// `insumos_faltantes`, pero el texto viaja listo para el que solo muestre el
// mensaje.
function mensajeFaltantes(faltantes) {
  return faltantes
    .map((grupo) => {
      const lista = grupo.insumos.map((item) => {
        const unidad = unidadLegible[item.unidad] ?? item.unidad.toLowerCase()
        return `${numero.format(item.falta_en_unidad)} ${unidad} de ${item.insumo}`
      })
      return `No alcanzan los insumos para ${grupo.receta}: faltan ${unirConY(lista)}.`
    })
    .join(' ')
}

class PedidosController {
  static async getAllPedidos(req, res) {
    try {
      const pedidos = await PedidosModel.findAll(req.query.cliente_id)
      res.json(pedidos)
    } catch (e) {
      responderError(res, e, 'obtener los pedidos')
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
      responderError(res, e, 'obtener el pedido')
    }
  }

  static async createPedido(req, res) {
    const parsed = PedidoZod.insertPedido(req.body)
    if (!parsed.success) {
      return res.status(400).json({ message: 'Datos invalidos', errors: parsed.error.issues })
    }

    try {
      const pedido = await PedidosModel.create(parsed.data)
      // El pedido se crea igual: el aviso es para que alcance a comprarse lo que
      // falta antes de la entrega, no para impedir la venta.
      res.status(201).json(PedidosController.#conAviso(pedido))
    } catch (e) {
      if (e.code === 'RECETA_INVALIDA') {
        return res.status(400).json({ message: e.message })
      }
      responderError(res, e, 'crear el pedido')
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
        // Puede ser que no exista, que este anulado o que ya se entrego:
        // distinguimos para que el mensaje sea util.
        const estado = await PedidosModel.findEstadoCodigo(id)
        if (estado === 'ANULADO') {
          return res.status(409).json({ message: 'No se puede editar un pedido anulado' })
        }
        if (estado === 'ENTREGADO') {
          return res.status(409).json({
            message: 'No se puede editar un pedido entregado. Devuélvelo a pendiente para corregirlo: los insumos vuelven al stock.',
          })
        }
        return res.status(404).json({ message: 'Pedido no encontrado' })
      }

      res.json(PedidosController.#conAviso(pedido))
    } catch (e) {
      if (e.code === 'RECETA_INVALIDA') {
        return res.status(400).json({ message: e.message })
      }
      responderError(res, e, 'actualizar el pedido')
    }
  }

  // Adjunta el texto del aviso cuando el pedido dejo insumos en rojo.
  static #conAviso(pedido) {
    const faltantes = pedido.insumos_faltantes ?? []
    if (!faltantes.length) return pedido
    return { ...pedido, aviso_stock: mensajeFaltantes(faltantes) }
  }

  // Solo mueve el estado, sin tocar las lineas ni los montos: es la accion del
  // dia a dia (marcar pagado, marcar entregado) y no deberia arrastrar el resto
  // del pedido.
  static async cambiarEstado(req, res) {
    const parsed = PedidoZod.cambiarEstado(req.body)
    if (!parsed.success) {
      return res.status(400).json({ message: 'Datos invalidos', errors: parsed.error.issues })
    }

    try {
      const pedido = await PedidosModel.cambiarEstado(req.params.id, parsed.data.codigo)

      if (!pedido) {
        const estado = await PedidosModel.findEstadoCodigo(req.params.id)
        if (estado === 'ANULADO') {
          return res.status(409).json({ message: 'No se puede cambiar el estado de un pedido anulado' })
        }
        return res.status(404).json({ message: 'Pedido no encontrado' })
      }

      res.json(pedido)
    } catch (e) {
      // Entregar es el unico punto que se bloquea por falta de insumos, y el
      // motivo va estructurado para que el front pueda listarlo por receta.
      if (e.code === 'STOCK_INSUFICIENTE') {
        return res.status(409).json({
          message: mensajeFaltantes(e.faltantes),
          code: e.code,
          faltantes: e.faltantes,
        })
      }
      responderError(res, e, 'cambiar el estado del pedido')
    }
  }

  // El pago va aparte del estado: un pedido puede pagarse antes de entregarse o
  // despues, y una cosa no dice nada de la otra.
  static async registrarPago(req, res) {
    const parsed = PedidoZod.registrarPago(req.body)
    if (!parsed.success) {
      return res.status(400).json({ message: 'Datos invalidos', errors: parsed.error.issues })
    }

    try {
      const pedido = await PedidosModel.registrarPago(req.params.id, parsed.data.monto_abonado)

      // Sin fila hay tres motivos posibles y conviene distinguirlos: el pedido
      // no existe, esta anulado, o el monto se pasa del total.
      if (!pedido) {
        const actual = await PedidosModel.findById(req.params.id)
        if (!actual) {
          return res.status(404).json({ message: 'Pedido no encontrado' })
        }
        if (actual.estado_codigo === 'ANULADO') {
          return res.status(409).json({ message: 'No se puede registrar un pago en un pedido anulado' })
        }
        return res.status(409).json({ message: 'El monto abonado no puede superar el total del pedido' })
      }

      res.json(pedido)
    } catch (e) {
      responderError(res, e, 'registrar el pago')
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
      responderError(res, e, 'anular el pedido')
    }
  }
}

module.exports = { PedidosController, mensajeFaltantes }
