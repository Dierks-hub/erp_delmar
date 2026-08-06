const express = require('express')

const { TiposRecetaController } = require('../controllers/tiposReceta.controller')

const tiposRecetaRouter = express.Router()

tiposRecetaRouter.get('/', TiposRecetaController.getAllTiposReceta)

module.exports = tiposRecetaRouter
