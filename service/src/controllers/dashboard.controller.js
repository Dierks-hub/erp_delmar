const { DashboardModel } = require('../models/dashboard.model')
const { responderError } = require('../utils/errores')

const locale = 'es-CL'

// La misma zona que usan las consultas. Todo lo que arme fechas acá tiene que
// declararla: si no, se usa la del proceso, que en el servidor es UTC y no
// coincidiría con los días que devuelve el SQL.
const zona = process.env.TZ_NEGOCIO || 'America/Santiago'

const diaCorto = new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: zona })
const mesCorto = new Intl.DateTimeFormat(locale, { month: 'short', timeZone: zona })
const claveCorta = new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: zona })

// Las etiquetas salen en minúscula y a veces con punto ("mié.", "ago."): se
// deja sólo el nombre, que es lo que entra en un eje sin espacio.
const sinPunto = (texto) => texto.replace('.', '')

// 'en-CA' da 'YYYY-MM-DD', que es justo el formato con el que el SQL devuelve
// el día. Formatear en la zona del negocio es lo que hace que las dos puntas
// hablen del mismo día.
const claveFecha = (fecha) => claveCorta.format(fecha)

// La consulta sólo devuelve los días o meses con movimiento. Acá se genera la
// serie completa y se cruza contra esas filas, porque un gráfico que salta del
// 3 al 7 dibuja esos dos puntos como si fueran consecutivos: la línea miente.
function serieCompleta({ filas, largo, columnaFecha, columnaValor, retroceder, etiquetar }) {
  const porFecha = new Map(filas.map((fila) => [fila[columnaFecha], Number(fila[columnaValor]) || 0]))

  const puntos = []
  for (let i = largo - 1; i >= 0; i--) {
    const fecha = retroceder(i)
    puntos.push({ etiqueta: etiquetar(fecha), valor: porFecha.get(claveFecha(fecha)) ?? 0 })
  }

  return puntos
}

// "Hoy" en la zona del negocio, no en la del proceso. Se ancla al mediodía UTC
// porque desde ahí ningún huso ni cambio de horario de verano corre el día al
// restar días o meses.
function hoyLocal() {
  const [anio, mes, dia] = claveFecha(new Date()).split('-').map(Number)
  return new Date(Date.UTC(anio, mes - 1, dia, 12))
}

// Chart.js espera arreglos paralelos: una etiqueta y un valor por punto.
function aChart(puntos, label) {
  return {
    labels: puntos.map((punto) => punto.etiqueta),
    datasets: [{ label, data: puntos.map((punto) => punto.valor) }],
  }
}

function ventasPorDia(filas) {
  const puntos = serieCompleta({
    filas,
    largo: 7,
    columnaFecha: 'dia',
    columnaValor: 'total',
    retroceder: (i) => {
      const fecha = hoyLocal()
      fecha.setUTCDate(fecha.getUTCDate() - i)
      return fecha
    },
    etiquetar: (fecha) => sinPunto(diaCorto.format(fecha)),
  })

  return aChart(puntos, 'Vendido')
}

// Una serie por métrica sobre los mismos seis meses: la ganancia alimenta el
// gráfico grande y las otras tres los mini gráficos de comparación.
function porMes(filas) {
  const serie = (columnaValor, label) =>
    aChart(
      serieCompleta({
        filas,
        largo: 6,
        columnaFecha: 'mes',
        columnaValor,
        retroceder: (i) => {
          const fecha = hoyLocal()
          fecha.setUTCDate(1)
          fecha.setUTCMonth(fecha.getUTCMonth() - i)
          return fecha
        },
        etiquetar: (fecha) => sinPunto(mesCorto.format(fecha)),
      }),
      label,
    )

  return {
    ganancia_meses: serie('ganancia', 'Ganancia'),
    ventas_meses: serie('ventas', 'Ventas'),
    insumos_meses: serie('insumos', 'Insumos'),
    despacho_meses: serie('despacho', 'Despacho'),
  }
}

// El gráfico radial dibuja un segmento por estado y el total al centro, así que
// necesita arreglos paralelos. Los códigos viajan aparte para que el front elija
// el color por estado y no por posición ni por el nombre visible.
function pedidosPorEstado(filas) {
  return {
    labels: filas.map((fila) => fila.nombre),
    codigos: filas.map((fila) => fila.codigo),
    datasets: [{ label: 'Pedidos', data: filas.map((fila) => fila.cantidad_mes) }],
    total: filas.reduce((suma, fila) => suma + fila.cantidad_mes, 0),
  }
}

class DashboardController {
  static async getResumen(req, res) {
    try {
      const resumen = await DashboardModel.findResumen()

      res.json({
        ...resumen,
        pedidos_por_estado: pedidosPorEstado(resumen.pedidos_por_estado),
      })
    } catch (e) {
      responderError(res, e, 'obtener el resumen')
    }
  }

  static async getSeries(req, res) {
    try {
      const series = await DashboardModel.findSeries()

      res.json({
        ventas_dias: ventasPorDia(series.ventas_dias),
        ...porMes(series.meses),
      })
    } catch (e) {
      responderError(res, e, 'obtener las series')
    }
  }
}

module.exports = { DashboardController }
