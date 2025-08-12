const mongoose = require('mongoose')

const SimulationSchema = new mongoose.Schema({
  inputs: {
    driversRequested: Number,
    start_time: String,
    max_hours: Number
  },
  summary: {
    totalProfit: Number,
    totalDeliveries: Number,
    onTimeDeliveries: Number,
    efficiency: Number,
    fuelCostByTraffic: Array
  },
  perOrder: Array, 
  warnings: [String]
}, { timestamps: true })

module.exports = mongoose.model('Simulation', SimulationSchema)
