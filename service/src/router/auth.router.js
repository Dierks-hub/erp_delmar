const express = require('express')

const { AuthController } = require('../controllers/auth.controller')
const { requireAuth } = require('../middleware/requireAuth')

const authRouter = express.Router()

authRouter.post('/login', AuthController.login)
authRouter.post('/logout', AuthController.logout)
authRouter.get('/yo', requireAuth, AuthController.yo)

module.exports = authRouter
