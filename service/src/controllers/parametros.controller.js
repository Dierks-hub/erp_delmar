const { ParametrosModel } = require('../models/parametros.model')
const { responderError } = require('../utils/errores')

// Solo se exponen los catalogos que la app necesita leer, para que el endpoint
// generico no se vuelva una puerta abierta a toda la tabla parametro.
const tiposPermitidos = new Set([
  'ESTADO_PEDIDO',
  'MEDIO_PAGO',
  'CANAL_VENTA',
  'TIPO_ENTREGA',
  'ESTADO_COMPRA',
  'TIPO_MOVIMIENTO',
])

class ParametrosController {
  static async getByTipo(req, res) {
    const tipo = String(req.params.tipo || '').toUpperCase()

    if (!tiposPermitidos.has(tipo)) {
      return res.status(404).json({ message: 'Catalogo no disponible' })
    }

    try {
      const parametros = await ParametrosModel.findByTipo(tipo)
      res.json(parametros)
    } catch (e) {
      responderError(res, e, 'obtener el catalogo')
    }
  }
}

module.exports = { ParametrosController }
