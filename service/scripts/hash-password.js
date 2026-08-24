// Genera el hash de una contraseña y arma el INSERT del usuario, para pegarlo
// en DBeaver. No toca la base: sólo imprime.
//
//   node scripts/hash-password.js "correo@ejemplo.cl" "la-clave" "Nombre"

const bcrypt = require('bcrypt')

const [email, password, nombre = 'Usuario'] = process.argv.slice(2)

if (!email || !password) {
  console.error('Uso: node scripts/hash-password.js "correo" "clave" "Nombre"')
  process.exit(1)
}


bcrypt.hash(password, 10).then((hash) => {
  console.log(`
INSERT INTO usuario (nombre, email, password_hash, rol_id)
VALUES ('${nombre.replace(/'/g, "''")}',
        '${email.replace(/'/g, "''")}',
        '${hash}',
        fn_parametro_id('ROL_USUARIO', 'ADMIN'));
`)
})
