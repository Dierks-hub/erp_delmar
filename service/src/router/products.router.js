const express = require('express')

const { ProductsController } = require('../controllers/products.controller')

const productsRouter = express.Router()

productsRouter.get('/', ProductsController.getAllProducts)
productsRouter.get('/:id', ProductsController.getProductById)
productsRouter.post('/', ProductsController.createProduct)
productsRouter.patch('/caja', ProductsController.moveProductsToCaja)
productsRouter.put('/:id', ProductsController.updateProduct)
productsRouter.delete('/:id', ProductsController.deleteProduct)

module.exports = productsRouter
