const express = require('express')

const { ProveedoresController } = require('../controllers/proveedores.controller')

const proveedoresRouter = express.Router()

proveedoresRouter.get('/', ProveedoresController.getAllProveedores)
proveedoresRouter.get('/:id', ProveedoresController.getProveedorById)
proveedoresRouter.post('/', ProveedoresController.createProveedor)
proveedoresRouter.put('/:id', ProveedoresController.updateProveedor)
proveedoresRouter.delete('/:id', ProveedoresController.deleteProveedor)

module.exports = proveedoresRouter