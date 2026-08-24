const env = require('./src/config/env')
const { startServer } = require('./src/bootstrap')
const host = (() => {
  try {
    return new URL(env.databaseUrl).host
  } catch {
    return 'desconocido'
  }
})()

console.log(`Entorno: ${env.nodeEnv} | Base: ${host}`)

process.on('unhandledRejection', (motivo) => {
  console.error('Promesa sin catch. Esto tumba el servidor:', motivo)
})

process.on('uncaughtException', (error) => {
  console.error('Excepción no capturada. El servidor se va a caer:', error)
  process.exit(1)
})

startServer(env.port)