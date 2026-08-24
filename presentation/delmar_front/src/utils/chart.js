// Configuración compartida de los gráficos (Chart.js). Acá vive lo que no
// cambia entre una vista y otra: la paleta, los ejes apagados y el plugin del
// total al centro. Cada página aporta sólo sus datos.

import { formatNumber } from './general'
import { tema } from '@/composables/useTema'

// El canvas no entiende var(--...), así que hay que resolver el color a mano.
//
// Leer `tema.value` no es un adorno: crea la dependencia reactiva que hace que
// los computed de las páginas se recalculen al cambiar de tema. Sin esa línea,
// el gráfico se quedaría con los colores del tema anterior hasta recargar.
function color(nombre) {
  tema.value
  const valor = getComputedStyle(document.documentElement).getPropertyValue(`--color-chart-${nombre}`).trim()

  // Si la variable no llegó al CSS, un color vacío rompe el canvas al armar un
  // gradiente. Mejor un gris visible que un gráfico caído.
  return valor || '#71717a'
}

const porEstado = {
  PENDIENTE: 'pendiente',
  ENTREGADO: 'entregado',
  ANULADO: 'anulado',
}

export function colorEstadoChart(codigo) {
  return color(porEstado[codigo] ?? 'anulado')
}

// La serie protagonista (hoy, el mes en curso) contra la que sólo acompaña.
export const colorSerie = () => color('serie')
export const colorSerieApagada = () => color('serie-apagada')

// Un solo tooltip para todos los gráficos: el título es la etiqueta del punto
// (el día, el mes, el estado) y el cuerpo el valor ya formateado.
//
// `item.parsed` cambia de forma según el tipo: en barras y línea es {x, y} y en
// la dona un número suelto, así que hay que aceptar los dos.
export function tooltipBase(formatear = formatNumber) {
  return {
    backgroundColor: color('tooltip'),
    padding: 10,
    cornerRadius: 8,
    titleFont: { size: 11, weight: '200' },
    titleColor: color('tooltip-titulo'),
    bodyFont: { size: 13, weight: '600' },
    displayColors: true,
    usePointStyle: true,
    boxWidth: 12,
    boxHeight: 12,
    boxPadding: 6,
    callbacks: {
      labelPointStyle: () => ({ pointStyle: 'rectRounded', rotation: 0 }),
      title: (items) => items[0]?.label ?? '',
      label: (item) => `${item.label}: ${formatear(item.parsed?.y ?? item.parsed)}`,
    },
  }
}

function opcionesConEje({ formatear = formatNumber } = {}) {
  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: tooltipBase(formatear),
    },
    scales: {
      x: {
        border: { display: false },
        grid: { display: false },
        ticks: { color: color('eje'), font: { size: 11 } },
      },
      y: { display: false, beginAtZero: true },
    },
  }
}

// Sparkline: sin ejes ni etiquetas, sólo la forma. Va debajo de un número que
// ya dice el valor exacto; acá lo único que importa es si sube o baja.
export function opcionesMini(config) {
  const opciones = opcionesConEje(config)

  return {
    ...opciones,
    scales: {
      x: { display: false },
      y: { display: false, beginAtZero: true },
    },
    datasets: { bar: { borderRadius: 2, borderSkipped: false } },
  }
}

// Barra apilada horizontal: una sola fila donde cada segmento es una parte del
// total. Sirve para proporciones, que es lo que se puede leer cuando todavía no
// hay historia que comparar.
export function opcionesComposicion({ formatear = formatNumber } = {}) {
  return {
    indexAxis: 'y',
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: tooltipBase(formatear),
    },
    scales: {
      x: { display: false, stacked: true },
      y: { display: false, stacked: true },
    },
    elements: { bar: { borderRadius: 6 } },
  }
}

export function opcionesBarras(config) {
  return {
    ...opcionesConEje(config),
    // El ancho de la barra se define en el dataset; esto sólo abre el aire
    // entre una y otra.
    datasets: { bar: { borderRadius: 4, borderSkipped: false } },
  }
}

// La estela bajo la línea: del color de la serie arriba, transparente abajo.
// Va como función porque el gradiente necesita el alto del área de dibujo, que
// no existe hasta que Chart.js mide el canvas.
function degradado() {
  return ({ chart }) => {
    const { chartArea, ctx } = chart
    if (!chartArea) return 'transparent'

    const tinte = colorSerie()
    const gradiente = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom)
    // Más suave que con un color: el negro al 35% se vuelve una mancha.
    gradiente.addColorStop(0, `${tinte}30`)
    gradiente.addColorStop(1, `${tinte}00`)
    return gradiente
  }
}

export function opcionesLinea(config) {
  const opciones = opcionesConEje(config)
  const tinte = colorSerie()

  return {
    ...opciones,
    elements: {
      line: {
        borderColor: tinte,
        borderWidth: 2,
        tension: 0.35,
        fill: 'origin',
        backgroundColor: degradado(),
      },
      point: { radius: 0, hoverRadius: 5, backgroundColor: tinte },
    },
    interaction: { mode: 'index', intersect: false },
  }
}

// `etiqueta` en null deja sólo el número al centro.
export function opcionesRadial({ etiqueta = null, formatear = formatNumber } = {}) {
  const colorTotal = color('total')
  const colorEtiqueta = color('eje')

  return {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '80%',
    rotation: -90,
    circumference: 180,
    layout: { padding: 24 },
    elements: {
      arc: {
        borderRadius: 8,
        spacing: 2,
        borderWidth: 0,
      },
    },
    plugins: {
      legend: { display: false },
      tooltip: tooltipBase(formatear),
      totalAlCentro: { etiqueta, colorTotal, colorEtiqueta },
    },
  }
}

// La cantidad de cada estado, por fuera de su arco y en su mismo color: con el
// anillo tan fino el número no cabe dentro de la banda.
export const valoresPorArco = {
  id: 'valoresPorArco',
  afterDatasetsDraw(chart) {
    const { ctx } = chart
    const [serie] = chart.data.datasets

    ctx.save()
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = '600 12px Inter, system-ui, sans-serif'

    chart.getDatasetMeta(0).data.forEach((arco, i) => {
      const valor = Number(serie.data[i]) || 0
      if (!valor) return

      const angulo = (arco.startAngle + arco.endAngle) / 2
      const radio = arco.outerRadius + 12

      ctx.fillStyle = serie.backgroundColor[i]
      ctx.fillText(formatNumber(valor), arco.x + Math.cos(angulo) * radio, arco.y + Math.sin(angulo) * radio)
    })

    ctx.restore()
  },
}

export const totalAlCentro = {
  id: 'totalAlCentro',
  afterDatasetsDraw(chart, args, opciones) {
    const [arco] = chart.getDatasetMeta(0).data
    if (!arco) return

    const total = chart.data.datasets[0].data.reduce((suma, valor) => suma + (Number(valor) || 0), 0)
    const { ctx } = chart

    ctx.save()
    ctx.textAlign = 'center'

    // En media dona el centro del arco cae abajo del todo, así que el texto
    // quedaría apoyado en el borde: se sube hasta la mitad del semicírculo.
    const mediaVuelta = (chart.options.circumference ?? 360) <= 180
    const subir = opciones.subirTotal ?? (mediaVuelta ? arco.outerRadius / 2 : 0)
    const centroY = arco.y - subir

    ctx.fillStyle = opciones.colorTotal ?? '#1a1a1a'
    ctx.font = '600 24px Inter, system-ui, sans-serif'
    // Con etiqueta hay que dejarle sitio abajo al texto chico.
    ctx.fillText(formatNumber(total), arco.x, opciones.etiqueta ? centroY - 6 : centroY)

    if (!opciones.etiqueta) {
      ctx.restore()
      return
    }

    ctx.fillStyle = opciones.colorEtiqueta ?? '#71717a'
    ctx.font = '400 12px Inter, system-ui, sans-serif'
    ctx.fillText(opciones.etiqueta, arco.x, arco.y + 12)

    ctx.restore()
  },
}
