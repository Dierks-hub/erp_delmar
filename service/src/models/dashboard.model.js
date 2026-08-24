const pool = require('../config/pg')
const dashboardSql = require('../sql/dashboard.sql')

class DashboardModel {
  // Todas las consultas son independientes, así que van en paralelo: el
  // dashboard es lo primero que se carga al abrir la app.
  static async findResumen() {
    const [hoy, mes, ganancia, gananciaHoy, compras, cobrado, porCobrar, estados, proximasEntregas, ultimosPedidos, stockBajo] =
      await Promise.all([
        pool.query(dashboardSql.resumenHoy),
        pool.query(dashboardSql.resumenMes),
        pool.query(dashboardSql.gananciaMes),
        pool.query(dashboardSql.gananciaHoy),
        pool.query(dashboardSql.comprasMes),
        pool.query(dashboardSql.cobradoMes),
        pool.query(dashboardSql.porCobrar),
        pool.query(dashboardSql.pedidosPorEstado),
        pool.query(dashboardSql.proximasEntregas),
        pool.query(dashboardSql.ultimosPedidos),
        pool.query(dashboardSql.stockBajo),
      ])

    return {
      hoy: {
        ...hoy.rows[0],
        ganancia: gananciaHoy.rows[0].ganancia,
      },
      mes: {
        ...mes.rows[0],
        ganancia: ganancia.rows[0].ganancia,
        costo_insumos: ganancia.rows[0].costo_insumos,
        compras_cantidad: compras.rows[0].compras,
        compras_total: compras.rows[0].total,
        cobrado: cobrado.rows[0].total,
        // La caja responde "cuanta plata quedo": lo cobrado menos lo gastado en
        // compras. Distinto de la ganancia, que no mira las compras del mes.
        caja: cobrado.rows[0].total - compras.rows[0].total,
      },
      // Todos los pedidos sin entregar, no solo los del mes: uno de julio que
      // sigue pendiente lo sigue estando hoy. El grafico usa el otro conteo.
      pendientes: estados.rows.find((estado) => estado.codigo === 'PENDIENTE')?.cantidad_total ?? 0,
      pedidos_por_estado: estados.rows,
      por_cobrar: {
        total: porCobrar.rows[0].total,
        pedidos: porCobrar.rows[0].pedidos,
      },
      proximas_entregas: proximasEntregas.rows,
      ultimos_pedidos: ultimosPedidos.rows,
      stock_bajo: stockBajo.rows,
    }
  }

  // Las series de los gráficos van aparte del resumen: son otra pregunta, se
  // refrescan a otro ritmo y así el resumen no se lleva dos consultas más.
  static async findSeries() {
    const [ventasDias, meses] = await Promise.all([
      pool.query(dashboardSql.ventasUltimosDias),
      pool.query(dashboardSql.resumenUltimosMeses),
    ])

    return {
      ventas_dias: ventasDias.rows,
      meses: meses.rows,
    }
  }
}

module.exports = { DashboardModel }

