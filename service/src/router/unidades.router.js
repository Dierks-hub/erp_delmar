const express = require('express')

const { UnidadesController } = require('../controllers/unidades.controller')

const unidadesRouter = express.Router()

unidadesRouter.get('/', UnidadesController.getAllUnidades)

module.exports = unidadesRouter
