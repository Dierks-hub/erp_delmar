const { Pool, types } = require('pg')

const env = require('./env')

types.setTypeParser(types.builtins.NUMERIC, (value) => (value === null ? null : Number(value)))

const pool = new Pool({
  connectionString: env.databaseUrl,
  ssl: { rejectUnauthorized: true },
  idleTimeoutMillis: 30_000,
})

pool.on('error', (err) => {
  console.error('Error en cliente ocioso del pool de Postgres:', err.message)
})

module.exports = pool