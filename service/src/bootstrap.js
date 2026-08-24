const path = require('path')
const express = require('express')
const cors = require('cors')
const cookieParser = require('cookie-parser')
const env = require('./config/env')

const {registerRouter} = require('./router/index')

const app = express()
const origenes = (env.corsOrigen || 'http://localhost:5173').split(',').map((origen) => origen.trim())

app.use(
  cors({
    origin: origenes,
    credentials: true,
  }),
)

app.use(express.json())
app.use(cookieParser())
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')))

registerRouter(app)

async function startServer(port = process.env.PORT || 3000) {
  return new Promise((resolve) => {
    const server = app.listen(port, () => {
      console.log(`Server listening on port ${port}`)
      resolve(server)
    })
  })
}

module.exports = { app, startServer }
