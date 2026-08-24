const express = require('express')

const { DashboardController } = require('../controllers/dashboard.controller')

const dashboardRouter = express.Router()

dashboardRouter.get('/', DashboardController.getResumen)
dashboardRouter.get('/series', DashboardController.getSeries)

module.exports = dashboardRouter
