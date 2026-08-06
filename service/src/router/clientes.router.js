const express = require('express')

const { ClientesController } = require('../controllers/clientes.controller')

const clientesRouter = express.Router()

clientesRouter.get('/', ClientesController.getAllClientes)
clientesRouter.get('/:id', ClientesController.getClienteById)
clientesRouter.post('/', ClientesController.createCliente)
clientesRouter.put('/:id', ClientesController.updateCliente)
clientesRouter.delete('/:id', ClientesController.deleteCliente)

module.exports = clientesRouter
