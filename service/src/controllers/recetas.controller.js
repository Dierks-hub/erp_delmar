const fs = require('fs')

const { RecetasModel } = require('../models/recetas.model')
const { RecetaZod } = require('../forms/recetas.forms')
const { uploadRecetaFoto } = require('../config/upload')
const { responderError } = require('../utils/errores')

// Guardar una receta puede violar mas de una constraint UNIQUE. Se decide por
// `e.table`, que viene en el error de pg, y nunca se adivina: si el choque es
// en otra tabla no se inventa una causa, se cae al mensaje generico y el detalle
// queda en la consola del servidor.
function mensajeDuplicado(e) {
  if (e.table === 'receta_ingrediente') {
    return 'Hay un insumo repetido: cada uno puede aparecer una sola vez en la receta'
  }
  if (e.table === 'receta') {
    return 'Ya existe una receta activa con ese nombre'
  }
  return null
}

class RecetasController {
  static async getAllRecetas(req, res) {
    try {
      const recetas = await RecetasModel.findAll()
      res.json(recetas)
    } catch (e) {
      responderError(res, e, 'obtener las recetas')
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
      responderError(res, e, 'obtener la receta')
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
      // Sólo si sabemos qué duplicado fue: si no, cae al manejo general, que da
      // un mensaje neutro y deja el detalle en la consola.
      const duplicado = e.code === '23505' && mensajeDuplicado(e)
      if (duplicado) {
        return res.status(409).json({ message: duplicado })
      }
      responderError(res, e, 'crear la receta')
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
      const duplicado = e.code === '23505' && mensajeDuplicado(e)
      if (duplicado) {
        return res.status(409).json({ message: duplicado })
      }
      responderError(res, e, 'actualizar la receta')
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
      responderError(res, e, 'eliminar la receta')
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
        responderError(res, e, 'guardar la imagen')
      }
    })
  }
}

module.exports = { RecetasController }
