// src/controllers/simulateController.js
const Driver = require('../models/Driver')
const RouteModel = require('../models/Route')
const Order = require('../models/Order')
const Simulation = require('../models/Simulation')

/**
 * parse duration "HH:MM" -> minutes
 */
function parseDurationToMin(str) {
  const [h, m] = String(str).split(':').map(s => parseInt(s, 10))
  if (isNaN(h) || isNaN(m)) return 0
  return h * 60 + m
}

/**
 * round-robin assignment of orders to drivers
 */
function assignOrdersToDrivers(orders, drivers) {
  const assignments = {}
  drivers.forEach(d => assignments[d._id] = [])
  let di = 0
  for (const o of orders) {
    const driver = drivers[di % drivers.length]
    assignments[driver._id].push(o)
    di++
  }
  return assignments
}

/**
 * main simulation function
 * inputs: { driversRequested, start_time, max_hours }
 */
async function runSimulation({ driversRequested, start_time, max_hours }) {
  const driversAll = await Driver.find().lean()
  const routes = await RouteModel.find().lean()
  const orders = await Order.find().lean()

  const warnings = []
  let driversToUse = Math.min(driversRequested, driversAll.length)
  if (driversRequested > driversAll.length) warnings.push(`requested ${driversRequested} drivers but only ${driversAll.length} available; using ${driversToUse}`)

  if (driversToUse === 0) throw new Error('No drivers available in DB')
  if (orders.length === 0) throw new Error('No orders available in DB')

  const drivers = driversAll.slice(0, driversToUse)

  const assignments = assignOrdersToDrivers(orders, drivers)

  let totalProfit = 0
  let totalDeliveries = 0
  let onTimeDeliveries = 0
  const fuelCostByTraffic = {}
  const perOrder = []

  const routeMap = {}
  for (const r of routes) routeMap[r.route_id] = r

  for (const driver of drivers) {
    let fatigue = false
    if (driver.past_week_hours) {
      const parts = driver.past_week_hours.split('|').map(p => parseFloat(p)).filter(Boolean)
      const last = parts[parts.length - 1]
      if (!isNaN(last) && last > 8) fatigue = true
    }

    const driverOrders = assignments[driver._id] || []
    for (const order of driverOrders) {
      const orderMinutes = parseDurationToMin(order.delivery_time)
      const route = routeMap[order.route_id]; 

      if (!route) {
        warnings.push(`Order ${order.order_id} has an invalid route ID: ${order.route_id}`);
        continue; 
      }

      let adjustedTime = orderMinutes
      if (fatigue) adjustedTime = Math.round(adjustedTime * 1.3)

      const isLate = adjustedTime > (route.base_time_min + 10)
      const penalty = isLate ? 50 : 0

      const bonus = (!isLate && order.value_rs > 1000) ? Math.round(order.value_rs * 0.10) : 0

      const perKm = 5 + (route.traffic_level === 'High' ? 2 : 0)
      const fuelCost = Math.round(route.distance_km * perKm)

      const orderProfit = order.value_rs + bonus - penalty - fuelCost

      fuelCostByTraffic[route.traffic_level] = (fuelCostByTraffic[route.traffic_level] || 0) + fuelCost

      perOrder.push({
        order_id: order.order_id,
        route_id: route.route_id,
        driver: driver.name,
        adjustedTime,
        baseTime: route.base_time_min,
        isLate,
        penalty,
        bonus,
        fuelCost,
        orderProfit
      })

      totalProfit += orderProfit
      totalDeliveries++
      if (!isLate) onTimeDeliveries++
    }
  }

  const fuelCostByTrafficArr = Object.keys(fuelCostByTraffic).map(k => ({ traffic: k, amount: fuelCostByTraffic[k] }))

  const efficiency = totalDeliveries === 0 ? 0 : (onTimeDeliveries / totalDeliveries) * 100

  const summary = {
    totalProfit,
    totalDeliveries,
    onTimeDeliveries,
    efficiency,
    fuelCostByTraffic: fuelCostByTrafficArr
  }

  const sim = new Simulation({
    inputs: { driversRequested, start_time, max_hours },
    summary,
    perOrder,
    warnings
  })
  await sim.save()

  return { inputs: sim.inputs, summary: sim.summary, perOrder: sim.perOrder, warnings }
}

module.exports = { runSimulation, parseDurationToMin, assignOrdersToDrivers }