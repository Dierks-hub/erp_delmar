
if (!process.env.DATABASE_URL) {
  try {
    process.loadEnvFile()
  } catch {
    // no .env file found — rely on variables already present in process.env
  }
}
if (!process.env.JWT_SECRET) {
  throw new Error('Falta JWT_SECRET en el .env')
}

if (!process.env.DATABASE_URL) {
  throw new Error('Falta DATABASE_URL. Usa `npm run dev` o `npm start`, que cargan el .env del entorno.')
}

module.exports = {
  port: process.env.PORT || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET,
  corsOrigen: process.env.CORS_ORIGENES,

  sesionHoras: Number(process.env.SESION_HORAS) || 12,
}
