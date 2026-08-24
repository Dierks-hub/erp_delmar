// Un error tiene dos públicos distintos y no se les dice lo mismo:
//
//   Quien usa la app  -> sólo lo que puede resolver por su cuenta ("ese cliente
//                        ya no existe, vuelve a elegir"). Si no puede hacer
//                        nada, un mensaje corto y honesto. Nunca nombres de
//                        tablas, códigos de Postgres ni migraciones: no le
//                        sirven, y leerlos da la sensación de que rompió algo.
//
//   Quien la mantiene -> todo, en la consola del servidor, con una pista de por
//                        dónde empezar a mirar.
//
// Por eso el detalle técnico jamás viaja en la respuesta HTTP.

// Errores que la persona SÍ puede resolver: los causó un dato que eligió.
const codigosDelUsuario = new Set([
  '23503', // referencia a algo que ya no existe
  '23505', // duplicado
  '23514', // un valor fuera del rango permitido
])

const nombreTabla = {
  cliente: 'el cliente',
  producto: 'el insumo',
  receta: 'la receta',
  proveedor: 'el proveedor',
  caja: 'la caja',
  marca: 'la marca',
  usuario: 'el usuario',
  parametro: 'la opción',
  pedido: 'el pedido',
  compra: 'la compra',
}

const comoSeLlama = (tabla) => nombreTabla[tabla] ?? 'el dato'

// 'Key (cliente_id)=(7) is not present in table "cliente".'
function referenciaRota(detalle) {
  const encontrado = /Key \((.+?)\)=\((.+?)\) is not present in table "(.+?)"/.exec(detalle ?? '')
  if (!encontrado) return null
  const [, columna, valor, tabla] = encontrado
  return { columna, valor, tabla }
}

// Lo que ve la persona. Corto, en su idioma, y sin pedirle que haga algo que no
// está en sus manos.
function mensajeParaElUsuario(e, accion) {
  if (e.code === '23503') {
    const roto = referenciaRota(e.detail)
    return roto
      ? `No se encontró ${comoSeLlama(roto.tabla)} que seleccionaste. Puede que ya no exista: actualiza la página y vuelve a elegir.`
      : 'Uno de los datos que seleccionaste ya no existe. Actualiza la página y vuelve a intentarlo.'
  }

  if (e.code === '23505') {
    return 'Ya existe un registro con esos datos. Revisa que no esté repetido.'
  }

  if (e.code === '23514') {
    return 'Alguna cantidad o precio no es válido. Revisa que los números sean mayores que cero.'
  }

  if (esProblemaDeConexion(e)) {
    return 'No hay conexión con el servidor. Revisa tu internet y vuelve a intentarlo.'
  }

  // Todo lo demás es problema del sistema: la persona no puede hacer nada al
  // respecto, así que no se le explica lo que no va a poder arreglar.
  return `No se pudo ${accion}. Vuelve a intentarlo; si sigue igual, avisa a quien mantiene el sistema.`
}

function esProblemaDeConexion(e) {
  return ['ECONNREFUSED', 'ETIMEDOUT', 'ENOTFOUND', '57P01', '08006', '08001'].includes(e.code)
}

function estadoHttp(e) {
  if (codigosDelUsuario.has(e.code)) return 400
  if (esProblemaDeConexion(e)) return 503
  return 500
}

// La pista es para la consola del servidor, no para la respuesta. Traduce el
// código de Postgres a por dónde empezar a buscar.
function pistaTecnica(e) {
  if (e.code === '42P01') {
    const objeto = /relation "(.+?)" does not exist/.exec(e.message ?? '')?.[1]
    return `La base no tiene "${objeto ?? 'una tabla o vista'}". Falta aplicar una migración de service/migrations.`
  }

  if (e.code === '42703') {
    const columna = /column "(.+?)"/.exec(e.message ?? '')?.[1]
    return `La base no tiene la columna "${columna ?? '?'}". Falta aplicar una migración de service/migrations.`
  }

  if (e.code === '23502') {
    return `La columna ${e.table ?? '?'}.${e.column ?? '?'} no acepta NULL. Puede ser una migración pendiente.`
  }

  if (e.code === '23503') {
    return `Clave foránea rota: ${e.detail ?? e.constraint ?? 'sin detalle'}`
  }

  if (e.code === '23505') {
    return `Duplicado en ${e.table ?? '?'} (${e.constraint ?? 'sin constraint'})`
  }

  if (esProblemaDeConexion(e)) {
    return 'No se pudo conectar a Postgres. Revisa DATABASE_URL y que la base esté arriba.'
  }

  return null
}

// Loguea con todo el detalle y responde con lo justo.
function responderError(res, e, accion) {
  const pista = pistaTecnica(e)

  console.error(`\n[fallo al ${accion}]`)
  if (pista) console.error(`  ${pista}`)
  console.error(e)

  res.status(estadoHttp(e)).json({ message: mensajeParaElUsuario(e, accion) })
}

module.exports = { responderError, mensajeParaElUsuario, pistaTecnica }
