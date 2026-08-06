const express = require('express')

const { RecetasController } = require('../controllers/recetas.controller')

const recetasRouter = express.Router()

recetasRouter.get('/', RecetasController.getAllRecetas)
recetasRouter.get('/:id', RecetasController.getRecetaById)
recetasRouter.post('/', RecetasController.createReceta)
recetasRouter.put('/:id', RecetasController.updateReceta)
recetasRouter.delete('/:id', RecetasController.deleteReceta)
recetasRouter.post('/:id/foto', RecetasController.uploadFoto)

module.exports = recetasRouter
