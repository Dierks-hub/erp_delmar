const testRouter = require('./testrouter')

function registerRouter(app) {
  app.use('/api/test', testRouter)
}

module.exports = { registerRouter }