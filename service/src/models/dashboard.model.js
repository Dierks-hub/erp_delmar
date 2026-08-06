const pool = require('../config/pg')
const dashboardSql = require('../sql/dashboard.sql')

class DashboardModel {
  // Todas las consultas son independientes, así que van en paralelo: el
  // dashboard es lo primero que se carga al abrir la app.
  static async findResumen() {
    const [hoy, mes, ganancia, pendientes, proximasEntregas, ultimosPedidos, stockBajo] =
      await Promise.all([
        pool.query(dashboardSql.resumenHoy),
        pool.query(dashboardSql.resumenMes),
        pool.query(dashboardSql.gananciaMes),
        pool.query(dashboardSql.pendientes),
        pool.query(dashboardSql.proximasEntregas),
        pool.query(dashboardSql.ultimosPedidos),
        pool.query(dashboardSql.stockBajo),
      ])

    return {
      hoy: hoy.rows[0],
      mes: {
        ...mes.rows[0],
        ganancia: ganancia.rows[0].ganancia,
        costo_insumos: ganancia.rows[0].costo_insumos,
      },
      pendientes: pendientes.rows[0].cantidad,
      proximas_entregas: proximasEntregas.rows,
      ultimos_pedidos: ultimosPedidos.rows,
      stock_bajo: stockBajo.rows,
    }
  }
}

module.exports = { DashboardModel }
