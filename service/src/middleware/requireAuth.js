const jwt = require('jsonwebtoken')

const env = require('../config/env')
const { nombreCookie } = require('../controllers/auth.controller')

// Sólo verifica la firma y deja el id en la request. No consulta la base: eso
// sería una consulta extra en cada endpoint, y para saber si el usuario sigue
// activo ya está `/api/auth/yo`, que el front llama al arrancar.
function requireAuth(req, res, next) {
  const token = req.cookies?.[nombreCookie]

  if (!token) {
    return res.status(401).json({ message: 'Necesitas iniciar sesión' })
  }

  try {
    const { sub } = jwt.verify(token, env.jwtSecret)
    req.usuarioId = sub
    next()
  } catch {
    // Vencido o alterado dan lo mismo desde afuera: hay que volver a entrar.
    res.status(401).json({ message: 'Tu sesión expiró' })
  }
}

module.exports = { requireAuth }
