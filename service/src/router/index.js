const testRouter = require('./testrouter')
const productsRouter = require('./products.router')
const cajasRouter = require('./cajas.router')
const categoriasRouter = require('./categorias.router')
const marcasRouter = require('./marcas.router')
const unidadesRouter = require('./unidades.router')
const clientesRouter = require('./clientes.router')
const recetasRouter = require('./recetas.router')
const tiposRecetaRouter = require('./tiposReceta.router')
const pedidosRouter = require('./pedidos.router')
const parametrosRouter = require('./parametros.router')
const dashboardRouter = require('./dashboard.router')

function registerRouter(app) {
  app.use('/api/test', testRouter)
  app.use('/api/products', productsRouter)
  app.use('/api/cajas', cajasRouter)
  app.use('/api/categorias', categoriasRouter)
  app.use('/api/marcas', marcasRouter)
  app.use('/api/unidades-medida', unidadesRouter)
  app.use('/api/clientes', clientesRouter)
  app.use('/api/recetas', recetasRouter)
  app.use('/api/tipos-receta', tiposRecetaRouter)
  app.use('/api/pedidos', pedidosRouter)
  app.use('/api/parametros', parametrosRouter)
  app.use('/api/dashboard', dashboardRouter)
}

module.exports = { registerRouter }
