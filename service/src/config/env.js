try {
  process.loadEnvFile()
} catch {
  // no .env file found — rely on variables already present in process.env
}

module.exports = {
  port: process.env.PORT || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  databaseUrl: process.env.DATABASE_URL,
}
