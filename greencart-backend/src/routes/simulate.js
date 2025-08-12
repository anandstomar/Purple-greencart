const express = require('express')
const asyncHandler = require('express-async-handler')
const { runSimulation } = require('../controllers/simulateController')

const router = express.Router()

router.post('/', asyncHandler(async (req, res) => {
  const { drivers, start_time, max_hours } = req.body

  if (drivers == null || start_time == null || max_hours == null) {
    return res.status(400).json({ message: 'drivers, start_time, max_hours are required' })
  }
  if (typeof drivers !== 'number' || drivers <= 0) return res.status(400).json({ message: 'drivers must be positive number' })
  if (!/^\d{2}:\d{2}$/.test(start_time)) return res.status(400).json({ message: 'start_time must be HH:MM' })
  if (typeof max_hours !== 'number' || max_hours <= 0) return res.status(400).json({ message: 'max_hours must be positive number' })

  const result = await runSimulation({ driversRequested: drivers, start_time, max_hours })
  res.json(result)
}))

const Simulation = require('../models/Simulation')
router.get('/latest', asyncHandler(async (req, res) => {
  const s = await Simulation.findOne().sort({ createdAt: -1 }).lean()
  if (!s) return res.status(404).json({ message: 'No simulations' })
  res.json({
    totalProfit: s.summary.totalProfit,
    onTimeDeliveries: s.summary.onTimeDeliveries,
    totalDeliveries: s.summary.totalDeliveries,
    efficiency: s.summary.efficiency,
    fuelCostByTraffic: s.summary.fuelCostByTraffic
  })
}))

module.exports = router

