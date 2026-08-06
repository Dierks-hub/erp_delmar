const express = require('express')

const { CajasController } = require('../controllers/cajas.controller')

const cajasRouter = express.Router()

cajasRouter.get('/', CajasController.getAllCajas)
cajasRouter.get('/:id', CajasController.getCajaById)
cajasRouter.post('/', CajasController.createCaja)
cajasRouter.put('/:id', CajasController.updateCaja)
cajasRouter.delete('/:id', CajasController.deleteCaja)

module.exports = cajasRouter
