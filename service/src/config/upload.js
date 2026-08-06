const path = require('path')
const crypto = require('crypto')
const multer = require('multer')

const recetasDir = path.join(__dirname, '..', '..', 'uploads', 'recetas')

const recetaFotoStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, recetasDir),
  filename: (req, file, cb) => {
    const suffix = crypto.randomUUID()
    cb(null, `${suffix}${path.extname(file.originalname)}`)
  },
})

// Lista explícita en vez de 'image/*': eso dejaba pasar SVG, que puede traer
// scripts embebidos y se sirve como archivo estático desde /uploads.
const tiposPermitidos = ['image/jpeg', 'image/png', 'image/webp']

function imageFileFilter(req, file, cb) {
  if (!tiposPermitidos.includes(file.mimetype)) {
    return cb(new Error('El archivo debe ser una imagen JPG, PNG o WebP'))
  }
  cb(null, true)
}

const uploadRecetaFoto = multer({
  storage: recetaFotoStorage,
  fileFilter: imageFileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
})

module.exports = { uploadRecetaFoto }
