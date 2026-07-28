const env = require('./src/config/env')
const { startServer } = require('./src/bootstrap')

startServer(env.port)
