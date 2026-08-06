const express = require('express')

const { CategoriasController } = require('../controllers/categorias.controller')

const categoriasRouter = express.Router()

categoriasRouter.get('/', CategoriasController.getAllCategorias)

module.exports = categoriasRouter
