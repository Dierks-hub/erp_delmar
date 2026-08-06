const findAll = `
  SELECT id, nombre, activo, created_at
    FROM marca
   WHERE activo = true
   ORDER BY nombre
`

module.exports = { findAll }
