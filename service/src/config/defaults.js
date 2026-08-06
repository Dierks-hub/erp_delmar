// TODO: reemplazar por el usuario autenticado cuando exista login.
// Las columnas `registrado_por` y `modificado_por` son NOT NULL en varias
// tablas y hoy no hay sesión de usuario en la aplicación.
const usuarioPorDefecto = 1

module.exports = { usuarioPorDefecto }
