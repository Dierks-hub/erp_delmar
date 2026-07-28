const express = require('express')

const testRouter = express.Router()

testRouter.get('/', (req, res) => {
  res.json({ message: 'Hola mundo' })
})

module.exports = testRouter