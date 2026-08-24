const express = require('express')

const { PedidosController } = require('../controllers/pedidos.controller')

const pedidosRouter = express.Router()

pedidosRouter.get('/', PedidosController.getAllPedidos)
pedidosRouter.get('/:id', PedidosController.getPedidoById)
pedidosRouter.post('/', PedidosController.createPedido)
pedidosRouter.put('/:id', PedidosController.updatePedido)
pedidosRouter.patch('/:id/estado', PedidosController.cambiarEstado)
pedidosRouter.patch('/:id/pago', PedidosController.registrarPago)
pedidosRouter.patch('/:id/anular', PedidosController.anularPedido)

module.exports = pedidosRouter
