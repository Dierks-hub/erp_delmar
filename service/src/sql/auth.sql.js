// El email se compara en minúsculas porque el índice único de la tabla es sobre
// lower(email): escribirlo con mayúsculas no debería impedir entrar.
const porEmail = `
  SELECT u.id,
         u.nombre,
         u.email,
         u.password_hash,
         u.activo,
         rol.codigo AS rol_codigo,
         rol.nombre AS rol_nombre
    FROM usuario u
    JOIN parametro rol ON rol.id = u.rol_id
   WHERE lower(u.email) = lower($1)
`

const porId = `
  SELECT u.id,
         u.nombre,
         u.email,
         u.activo,
         rol.codigo AS rol_codigo,
         rol.nombre AS rol_nombre
    FROM usuario u
    JOIN parametro rol ON rol.id = u.rol_id
   WHERE u.id = $1
`

const marcarAcceso = `
  UPDATE usuario
     SET ultimo_acceso = now()
   WHERE id = $1
`

module.exports = { porEmail, porId, marcarAcceso }
