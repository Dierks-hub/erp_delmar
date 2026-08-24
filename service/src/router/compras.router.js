const express = require('express')

const { ComprasController } = require('../controllers/compras.controller')

const comprasRouter = express.Router()

comprasRouter.get('/', ComprasController.getAllCompras)
comprasRouter.get('/:id', ComprasController.getCompraById)
comprasRouter.post('/', ComprasController.createCompra)
comprasRouter.put('/:id', ComprasController.updateCompra)

module.exports = comprasRouter