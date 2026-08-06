const z = require('zod')

z.config(z.locales.es())
z.config({
  customError: (iss) => {
    const key = iss.path?.[iss.path.length - 1]
    if (iss.input === undefined) return 'El campo es requerido.'

    if (iss.code === 'too_big') {
      switch (iss.origin) {
        case 'number':
        case 'int':
        case 'bigint':
          return `El valor debe ser menor a ${iss.maximum}`
        case 'string':
          return `El campo no puede tener más de ${iss.maximum} ${iss.maximum === 1 ? 'carácter' : 'caracteres'}`
        case 'date':
          return `La fecha no puede ser mayor a ${iss.maximum}.`
      }
    }

    if (iss.code === 'too_small') {
      switch (iss.origin) {
        case 'number':
        case 'int':
        case 'bigint':
          return `El campo debe ser mayor a ${iss.minimum}.`
        case 'date':
          return `La fecha no puede ser menor a ${iss.minimum}.`
        case 'string':
          return `El campo no puede tener menos de ${iss.minimum} ${iss.minimum === 1 ? 'caractér' : 'caracteres'}.`
      }
    }

    if (iss.code === 'invalid_type') {
      switch (iss.expected) {
        case 'number':
        case 'int':
        case 'bigint':
        case 'date':
        case 'string':
          return `${String(key ?? 'Campo')} debe ser de tipo ${iss.expected}`
      }
    }

    return undefined
  },
})

module.exports = z
