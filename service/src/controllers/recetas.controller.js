const fs = require('fs')

const { RecetasModel } = require('../models/recetas.model')
const { RecetaZod } = require('../forms/recetas.forms')
const { uploadRecetaFoto } = require('../config/upload')

// Guardar una receta puede violar mas de una constraint UNIQUE. Se decide por
// `e.table`, que viene en el error de pg, y nunca se adivina: si el choque es
// en otra tabla se dice cual, porque afirmar la causa equivocada manda a buscar
// el problema al lugar incorrecto.
function mensajeDuplicado(e) {
  if (e.table === 'receta_ingrediente') {
    return 'Hay un insumo repetido: cada uno puede aparecer una sola vez en la receta'
  }
  if (e.table === 'receta') {
    return 'Ya existe una receta activa con ese nombre'
  }
  return `Dato duplicado en ${e.table ?? 'la base de datos'} (${e.constraint ?? 'sin constraint'})`
}

// 23502 = not_null_violation. Pasa cuando el codigo manda un campo opcional que
// la base todavia exige, tipicamente por una migracion sin aplicar.
function esColumnaObligatoria(e) {
  return e.code === '23502'
}

function mensajeColumnaObligatoria(e) {
  if (e.table === 'receta_ingrediente' && e.column === 'cantidad') {
    return 'La base todavía exige cantidad en cada ingrediente. Falta aplicar la migración 002_ingrediente_sin_cantidad.sql'
  }
  return `Falta un dato obligatorio: ${e.table ?? 'tabla'}.${e.column ?? 'columna'}`
}

class RecetasController {
  static async getAllRecetas(req, res) {
    try {
      const recetas = await RecetasModel.findAll()
      res.json(recetas)
    } catch (e) {
      res.status(500).json({ message: 'Error al obtener las recetas' })
    }
  }

  static async getRecetaById(req, res) {
    try {
      const receta = await RecetasModel.findById(req.params.id)
      if (!receta) {
        return res.status(404).json({ message: 'Receta no encontrada' })
      }
      res.json(receta)
    } catch (e) {
      res.status(500).json({ message: 'Error al obtener la receta' })
    }
  }

  static async createReceta(req, res) {
    const parsed = RecetaZod.insertReceta(req.body)
    if (!parsed.success) {
      return res.status(400).json({ message: 'Datos invalidos', errors: parsed.error.issues })
    }

    try {
      const receta = await RecetasModel.create(parsed.data)
      res.status(201).json(receta)
    } catch (e) {
      if (e.code === '23505') {
        return res.status(409).json({ message: mensajeDuplicado(e) })
      }
      if (esColumnaObligatoria(e)) {
        return res.status(400).json({ message: mensajeColumnaObligatoria(e) })
      }
      console.error('createReceta:', e)
      res.status(500).json({ message: 'Error al crear la receta' })
    }
  }

  static async updateReceta(req, res) {
    const parsed = RecetaZod.updateReceta({ ...req.body, id: req.params.id })
    if (!parsed.success) {
      return res.status(400).json({ message: 'Datos invalidos', errors: parsed.error.issues })
    }

    try {
      const { id, ...data } = parsed.data
      const receta = await RecetasModel.update(id, data)
      if (!receta) {
        return res.status(404).json({ message: 'Receta no encontrada' })
      }
      res.json(receta)
    } catch (e) {
      if (e.code === '23505') {
        return res.status(409).json({ message: mensajeDuplicado(e) })
      }
      if (esColumnaObligatoria(e)) {
        return res.status(400).json({ message: mensajeColumnaObligatoria(e) })
      }
      console.error('updateReceta:', e)
      res.status(500).json({ message: 'Error al actualizar la receta' })
    }
  }

  static async deleteReceta(req, res) {
    try {
      const receta = await RecetasModel.remove(req.params.id)
      if (!receta) {
        return res.status(404).json({ message: 'Receta no encontrada' })
      }
      res.status(204).send()
    } catch (e) {
      res.status(500).json({ message: 'Error al eliminar la receta' })
    }
  }

  static async uploadFoto(req, res) {
    uploadRecetaFoto.single('foto')(req, res, async (err) => {
      if (err) {
        return res.status(400).json({ message: err.message || 'No se pudo subir la imagen' })
      }
      if (!req.file) {
        return res.status(400).json({ message: 'Falta el archivo de imagen' })
      }

      const foto = `/uploads/recetas/${req.file.filename}`

      try {
        const updated = await RecetasModel.updateFoto(req.params.id, foto)
        if (!updated) {
          fs.unlink(req.file.path, () => {})
          return res.status(404).json({ message: 'Receta no encontrada' })
        }
        res.json(updated)
      } catch (e) {
        fs.unlink(req.file.path, () => {})
        res.status(500).json({ message: 'Error al guardar la imagen' })
      }
    })
  }
}

module.exports = { RecetasController }
