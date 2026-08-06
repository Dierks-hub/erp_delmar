const express = require('express')

const { MarcasController } = require('../controllers/marcas.controller')

const marcasRouter = express.Router()

marcasRouter.get('/', MarcasController.getAllMarcas)

module.exports = marcasRouter
