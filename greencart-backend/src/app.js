// src/app.js
const express = require('express')
const cors = require('cors')
const authRoutes = require('./routes/auth')
const driversRoutes = require('./routes/drivers')
const routesRoutes = require('./routes/routes')
const ordersRoutes = require('./routes/orders')
const simulateRoutes = require('./routes/simulate')

const app = express()
app.use(cors())
app.use(express.json())

app.use('/api/auth', authRoutes)
app.use('/api/drivers', driversRoutes)
app.use('/api/routes', routesRoutes)
app.use('/api/orders', ordersRoutes)
app.use('/api/simulate', simulateRoutes)
app.get('/api/health', (req, res) => res.json({ ok: true }))


app.use((err, req, res, next) => {
  console.error(err)
  res.status(err.status || 500).json({ message: err.message || 'Server error' })
})

module.exports = app

