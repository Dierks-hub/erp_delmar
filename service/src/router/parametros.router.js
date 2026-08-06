const express = require('express')

const { ParametrosController } = require('../controllers/parametros.controller')

const parametrosRouter = express.Router()

parametrosRouter.get('/:tipo', ParametrosController.getByTipo)

module.exports = parametrosRouter
