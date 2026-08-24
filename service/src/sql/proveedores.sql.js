const selectProveedor = `
  SELECT id, nombre, contacto, telefono, email, ubicacion, notas, activo, created_at
    FROM proveedor
`

const findAll = `${selectProveedor} WHERE activo = true ORDER BY nombre`

const findById = `${selectProveedor} WHERE id = $1 AND activo = true`

// Case insensitive: el usuario escribe el nombre a mano en cada compra y
// "Lider" no deberia crear un proveedor distinto de "lider".
const findByNombre = `${selectProveedor} WHERE lower(nombre) = lower($1)`

const insert = `
  INSERT INTO proveedor (nombre, contacto, telefono, email, ubicacion, notas, registrado_por)
  VALUES ($1, $2, $3, $4, $5, $6, $7)
  RETURNING id, nombre, contacto, telefono, email, ubicacion, notas, activo, created_at
`

const update = `
  UPDATE proveedor
     SET nombre = $2,
         contacto = $3,
         telefono = $4,
         email = $5,
         ubicacion = $6,
         notas = $7
   WHERE id = $1
     AND activo = true
  RETURNING id, nombre, contacto, telefono, email, ubicacion, notas, activo, created_at
`

const softDelete = `
  UPDATE proveedor
     SET activo = false
   WHERE id = $1
     AND activo = true
  RETURNING id
`

module.exports = { findAll, findById, findByNombre, insert, update, softDelete }