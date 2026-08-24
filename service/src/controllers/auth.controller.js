const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')

const env = require('./../config/env')
const { AuthModel } = require('../models/auth.model')
const { responderError } = require('../utils/errores')

const nombreCookie = 'delmar_sesion'
const duracionMs = env.sesionHoras * 60 * 60 * 1000

// httpOnly para que ningún script pueda leer el token, ni siquiera uno inyectado
// por una dependencia. `secure` sólo en producción: en desarrollo la app corre
// por http en la red local y el navegador descartaría la cookie.
function opcionesCookie() {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.nodeEnv === 'production',
    maxAge: duracionMs,
    path: '/',
  }
}

// Lo que va al front nunca incluye el hash: se arma a mano y no con un spread
// del registro, para que agregar una columna sensible mañana no la filtre sola.
function usuarioPublico(usuario) {
  return {
    id: usuario.id,
    nombre: usuario.nombre,
    email: usuario.email,
    rol: usuario.rol_codigo,
  }
}

class AuthController {
  static async login(req, res) {
    const { email, password } = req.body ?? {}

    if (!email || !password) {
      return res.status(400).json({ message: 'Escribe tu correo y tu contraseña' })
    }

    try {
      const usuario = await AuthModel.findByEmail(email)

      // El mismo mensaje para usuario inexistente, clave incorrecta y cuenta
      // desactivada: distinguirlos le diría a un extraño qué correos existen.
      // Y se compara igual contra un hash falso cuando no hay usuario, para que
      // el tiempo de respuesta no delate la diferencia.
      const hash = usuario?.password_hash ?? '$2b$10$invalidinvalidinvalidinvalidinvalidinvalidinvalidinvalidin'
      const coincide = await bcrypt.compare(password, hash)

      if (!usuario || !usuario.activo || !coincide) {
        return res.status(401).json({ message: 'Correo o contraseña incorrectos' })
      }

      const token = jwt.sign({ sub: String(usuario.id) }, env.jwtSecret, { expiresIn: `${env.sesionHoras}h` })

      AuthModel.marcarAcceso(usuario.id).catch(() => {})

      res.cookie(nombreCookie, token, opcionesCookie())
      res.json(usuarioPublico(usuario))
    } catch (e) {
      responderError(res, e, 'iniciar sesión')
    }
  }

  static logout(req, res) {
    // Las opciones tienen que coincidir con las de la cookie original o el
    // navegador la deja donde está.
    res.clearCookie(nombreCookie, { ...opcionesCookie(), maxAge: undefined })
    res.status(204).end()
  }

  // La usa el front al arrancar para saber si la sesión sigue viva sin tener
  // que guardar nada del usuario en el navegador.
  static async yo(req, res) {
    try {
      const usuario = await AuthModel.findById(req.usuarioId)

      if (!usuario || !usuario.activo) {
        return res.status(401).json({ message: 'Sesión no válida' })
      }

      res.json(usuarioPublico(usuario))
    } catch (e) {
      responderError(res, e, 'obtener la sesión')
    }
  }
}

module.exports = { AuthController, nombreCookie }
