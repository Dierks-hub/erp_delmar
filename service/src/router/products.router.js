const express = require('express')

const { ProductsController } = require('../controllers/products.controller')

const productsRouter = express.Router()

productsRouter.get('/', ProductsController.getAllProducts)

module.exports = productsRouter
