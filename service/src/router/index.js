const testRouter = require('./testrouter')
const productsRouter = require('./products.router')

function registerRouter(app) {
  app.use('/api/test', testRouter)
  app.use('/api/products', productsRouter)
}

module.exports = { registerRouter }