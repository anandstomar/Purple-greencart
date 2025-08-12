const { parseDurationToMin, runSimulation } = require('../src/controllers/simulateController')
const mongoose = require('mongoose')
const connectDB = require('../src/config/db')
require('dotenv').config()

describe('Simulation utility functions', () => {
  test('parseDurationToMin works', () => {
    expect(parseDurationToMin('02:07')).toBe(127)
    expect(parseDurationToMin('00:30')).toBe(30)
    expect(parseDurationToMin('1:05')).toBe(65)
  })
})


describe('Simulation integration (requires DB)', () => {
  beforeAll(async () => {
    await connectDB(process.env.MONGODB_URI || 'mongodb://localhost:27017/greencart')
  }, 20000)

  afterAll(async () => {
    await mongoose.connection.close()
  })

  test('runSimulation returns summary structure', async () => {
    const res = await runSimulation({ driversRequested: 3, start_time: '08:00', max_hours: 8 })
    expect(res.summary).toHaveProperty('totalProfit')
    expect(res.summary).toHaveProperty('totalDeliveries')
    expect(res.perOrder).toBeInstanceOf(Array)
  }, 20000)
})
