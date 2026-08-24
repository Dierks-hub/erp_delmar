<script setup>
import { computed, onMounted } from 'vue'
import Badge from '@/components/Badge.vue'
import { useDashboardStore } from '@/stores/dashboard'
import { formatCurrency, formatNumber } from '@/utils/general'
import { colorEstadoChart, colorSerie, colorSerieApagada, opcionesBarras, opcionesComposicion, opcionesLinea, opcionesRadial, totalAlCentro, valoresPorArco } from '@/utils/chart'
import AppChart from '@/components/AppChart.vue'
import Icons from '@/assets/icon/Icons.vue'

const dashboard = useDashboardStore()

const mes = computed(() => dashboard.resumen?.mes ?? {})
const perdida = computed(() => Number(mes.value.ganancia) < 0)
const hoy = computed(() => dashboard.resumen?.hoy ?? {})

const detalleHoy = computed(() => {
  const pedidos = Number(hoy.value.pedidos) || 0
  return pedidos === 1 ? '1 pedido' : `${formatNumber(pedidos)} pedidos`
})

// El despacho cobrado no es margen del negocio: entra para cubrir el envío. La
// ganancia ya lo deja fuera, así que el total también tiene que dejarlo fuera o
// el porcentaje sale más bajo de lo real.
const ventasProductos = computed(() => (Number(mes.value.total) || 0) - (Number(mes.value.despacho) || 0))

const margen = computed(() => {
  if (!ventasProductos.value) return null
  return Math.round((Number(mes.value.ganancia) / ventasProductos.value) * 100)
})

// El back manda labels, codigos y data; el color se decide acá, que es donde
// vive el estilo.
const estados = computed(() => dashboard.resumen?.pedidos_por_estado ?? null)

const datosEstados = computed(() => {
  if (!estados.value) return null
  const [serie] = estados.value.datasets

  // Un estado en 0 no tiene arco que dibujar, pero con las puntas redondeadas
  // igual deja un punto suelto en el anillo. Se saca de la serie.
  const visibles = serie.data.map((_, i) => i).filter((i) => Number(serie.data[i]) > 0)

  return {
    labels: visibles.map((i) => estados.value.labels[i]),
    datasets: [
      {
        ...serie,
        data: visibles.map((i) => serie.data[i]),
        backgroundColor: visibles.map((i) => colorEstadoChart(estados.value.codigos[i])),
      },
    ],
  }
})

// Computed y no constantes: las funciones de `utils/chart` leen los colores del
// tema, así que al cambiarlo estas opciones se recalculan y el gráfico se
// redibuja solo.
const opcionesEstados = computed(() => opcionesRadial())

// Sale de los datos ya filtrados, no del original: si un estado no tiene arco
// tampoco tiene por qué aparecer en la leyenda.
const leyendaEstados = computed(() => {
  if (!datosEstados.value) return []
  const [serie] = datosEstados.value.datasets

  return datosEstados.value.labels.map((nombre, i) => ({ nombre, color: serie.backgroundColor[i] }))
})

const series = computed(() => dashboard.series)

// El último día es hoy y es el que importa: va en verde y los seis anteriores
// en gris, que es lo que convierte la barra en una comparación.
const datosVentasDias = computed(() => {
  const fuente = series.value?.ventas_dias
  if (!fuente) return null
  const [serie] = fuente.datasets
  const ultimo = serie.data.length - 1

  return {
    labels: fuente.labels,
    datasets: [
      {
        ...serie,
        backgroundColor: serie.data.map((_, i) => (i === ultimo ? colorSerie() : colorSerieApagada())),
      },
    ],
  }
})

// De cada peso vendido, cuánto se fue en insumos y cuánto quedó. Con un solo
// mes de historia esta proporción sí dice algo; una tendencia, no.
const composicion = computed(() => {
  const insumos = Number(mes.value.costo_insumos) || 0
  const ganancia = Number(mes.value.ganancia) || 0
  if (!insumos && !ganancia) return null

  return {
    labels: ['Mes'],
    datasets: [
      { label: 'Insumos', data: [insumos], backgroundColor: colorSerieApagada() },
      { label: 'Ganancia', data: [ganancia], backgroundColor: colorSerie() },
    ],
  }
})

const partes = computed(() => {
  const ventas = ventasProductos.value || 1

  return [
    { titulo: 'Insumos', valor: mes.value.costo_insumos, color: colorSerieApagada(), porcentaje: Math.round(((Number(mes.value.costo_insumos) || 0) / ventas) * 100) },
    { titulo: 'Ganancia', valor: mes.value.ganancia, color: colorSerie(), porcentaje: Math.round(((Number(mes.value.ganancia) || 0) / ventas) * 100) },
  ]
})

const opcionesComposicionMes = computed(() => opcionesComposicion({ formatear: formatCurrency }))

const datosGananciaMeses = computed(() => {
  const fuente = series.value?.ganancia_meses
  if (!fuente) return null

  return { labels: fuente.labels, datasets: fuente.datasets }
})

const opcionesVentasDias = computed(() => opcionesBarras({ formatear: formatCurrency }))
const opcionesGananciaMeses = computed(() => opcionesLinea({ formatear: formatCurrency }))

const cargaInicial = computed(() => dashboard.loading && !dashboard.resumen)
const errorSinDatos = computed(() => dashboard.error && !dashboard.resumen)

onMounted(() => {
  dashboard.fetchResumen()
  dashboard.fetchSeries()
})
</script>

<template>
  <div class="flex flex-col gap-4">
    <p v-if="errorSinDatos" class="text-u-danger-500">No se pudo cargar el resumen.</p>
    <!-- Reproduce las cuatro piezas del inicio con sus mismas alturas: la card
         de ganancias con su gráfico, la de composición, y las dos de abajo. -->
    <template v-else-if="cargaInicial">
      <Card class="rounded-3xl! shadow-sm!">
        <template #content>
          <div class="flex flex-col gap-2">
            <div class="flex items-center justify-between gap-2">
              <Skeleton width="9rem" height="0.9rem" />
              <Skeleton width="6rem" height="1.4rem" borderRadius="9999px" />
            </div>
            <Skeleton width="12rem" height="2.5rem" />
            <Skeleton height="7rem" class="mt-2!" />
          </div>
        </template>
      </Card>

      <Card class="rounded-3xl! shadow-sm!" :pt="{ body: { class: 'px-4! py-4!' } }">
        <template #content>
          <div class="flex flex-col gap-3">
            <Skeleton width="11rem" height="0.9rem" />
            <Skeleton height="2rem" borderRadius="0.5rem" />
            <Skeleton width="70%" height="0.75rem" />
          </div>
        </template>
      </Card>

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Card v-for="n in 2" :key="n" class="rounded-3xl! shadow-sm!">
          <template #content>
            <div class="flex flex-col gap-2">
              <Skeleton width="6rem" height="0.8rem" />
              <Skeleton width="9rem" height="1.6rem" />
              <Skeleton height="6rem" class="mt-2!" />
            </div>
          </template>
        </Card>
      </div>
    </template>


    <Card v-else class="rounded-3xl! shadow-sm! transition-opacity" :class="{ 'opacity-60': dashboard.loading }">
      <template #content>
        <div class="flex flex-col gap-2">
          <div class="flex flex-row justify-between items-center">
            <div><p class="text-sm font-medium">Ganancias del mes</p></div>
            <div>
              <Badge v-if="margen !== null" :color="perdida ? 'red' : 'green'">
                <Icons name="trending_up" size="14px"></Icons>
                {{ margen }}% de margen
              </Badge>
            </div>
          </div>
          <div class="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span class="text-4xl font-semibold" :class="perdida ? 'text-badge-red' : 'text-tinta'">
              {{ formatCurrency(mes.ganancia) }}
            </span>
          </div>

          <div v-if="datosGananciaMeses" class="-mx-1 h-28">
            <AppChart type="line" :data="datosGananciaMeses" :options="opcionesGananciaMeses" />
          </div>
        </div>
      </template>
    </Card>

    <Card v-if="composicion" class="rounded-3xl! shadow-sm!" :pt="{ body: { class: 'px-4! py-4!' } }">
      <template #content>
        <div class="flex flex-col gap-3">
          <div class="flex items-baseline justify-between gap-2">
            <p class="text-sm font-medium text-tinta">En qué se reparte la venta</p>
            <p class="shrink-0 text-xs text-tinta-tenue">{{ formatCurrency(ventasProductos) }}</p>
          </div>

          <div class="h-8">
            <AppChart type="bar" :data="composicion" :options="opcionesComposicionMes" />
          </div>

          <ul class="flex flex-wrap items-center gap-x-4 gap-y-1">
            <li v-for="parte in partes" :key="parte.titulo" class="flex items-center gap-1.5 text-xs">
              <span class="h-2.5 w-2.5 shrink-0 rounded-[3px]" :style="{ backgroundColor: parte.color }"></span>
              <span class="text-tinta-suave">{{ parte.titulo }}</span>
              <span class="font-semibold text-tinta">{{ formatCurrency(parte.valor) }}</span>
              <span class="text-tinta-tenue">{{ parte.porcentaje }}%</span>
            </li>
          </ul>

          <p v-if="Number(mes.despacho) > 0" class="text-xs text-tinta-tenue">Además se cobraron {{ formatCurrency(mes.despacho) }} de despacho, que no entran en este reparto.</p>
        </div>
      </template>
    </Card>

    <div class="flex flex-row gap-2">
      <Card class="min-w-0 flex-1 rounded-3xl! shadow-sm!">
        <template #content>
          <p class="text-xs font-medium text-tinta-suave">Vendido hoy</p>
          <p class="truncate text-2xl font-semibold text-tinta">{{ formatCurrency(hoy.total) }}</p>
          <p class="truncate text-xs text-tinta-tenue">{{ detalleHoy }} · ganancia {{ formatCurrency(hoy.ganancia) }}</p>

          <div v-if="datosVentasDias" class="mt-3 h-24">
            <AppChart type="bar" :data="datosVentasDias" :options="opcionesVentasDias" />
          </div>
        </template>
      </Card>
    </div>

    <Card v-if="estados" class="rounded-3xl! shadow-sm!">
      <template #content>
        <p class="text-sm font-medium text-tinta">Pedidos del mes</p>

        <p v-if="!estados.total" class="py-6 text-center text-sm text-tinta-suave">Todavía no hay pedidos este mes.</p>
        <template v-else>
          <div class="h-56">
            <AppChart type="doughnut" :data="datosEstados" :options="opcionesEstados" :plugins="[totalAlCentro, valoresPorArco]" />
          </div>

          <ul class="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
            <li v-for="item in leyendaEstados" :key="item.nombre" class="flex items-center gap-1.5 text-xs text-tinta-suave">
              <span class="h-2.5 w-2.5 shrink-0 rounded-[3px]" :style="{ backgroundColor: item.color }"></span>
              {{ item.nombre }}
            </li>
          </ul>
        </template>
      </template>
    </Card>
  </div>
</template>
