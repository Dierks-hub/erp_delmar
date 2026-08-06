const findAll = `
  SELECT id,
         rut,
         nombre,
         email,
         telefono,
         direccion,
         notas,
         activo,
         created_at,
         updated_at
    FROM cliente
   WHERE activo = true
   ORDER BY nombre
`

const findById = `
  SELECT id,
         rut,
         nombre,
         email,
         telefono,
         direccion,
         notas,
         activo,
         created_at,
         updated_at
    FROM cliente
   WHERE id = $1
     AND activo = true
`

const insert = `
  INSERT INTO cliente (rut, nombre, email, telefono, direccion, notas)
  VALUES ($1, $2, $3, $4, $5, $6)
  RETURNING id, rut, nombre, email, telefono, direccion, notas, activo, created_at, updated_at
`

const update = `
  UPDATE cliente
     SET rut = $2,
         nombre = $3,
         email = $4,
         telefono = $5,
         direccion = $6,
         notas = $7
   WHERE id = $1
     AND activo = true
  RETURNING id, rut, nombre, email, telefono, direccion, notas, activo, created_at, updated_at
`

const softDelete = `
  UPDATE cliente
     SET activo = false
   WHERE id = $1
     AND activo = true
  RETURNING id
`

module.exports = { findAll, findById, insert, update, softDelete }
