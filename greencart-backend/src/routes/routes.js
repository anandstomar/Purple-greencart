const express = require('express')
const asyncHandler = require('express-async-handler')
const RouteModel = require('../models/Route')

const router = express.Router()

router.get('/', asyncHandler(async (req, res) => {
  const routes = await RouteModel.find().lean()
  res.json(routes)
}))

router.post('/', asyncHandler(async (req, res) => {
  const { route_id, distance_km, traffic_level, base_time_min } = req.body
  if (route_id == null || distance_km == null || !traffic_level || base_time_min == null) return res.status(400).json({ message: 'missing fields' })
  const r = new RouteModel({ route_id, distance_km, traffic_level, base_time_min })
  await r.save()
  res.status(201).json(r)
}))

router.delete('/:id', asyncHandler(async (req, res) => {
  await RouteModel.findByIdAndDelete(req.params.id)
  res.json({ ok: true })
}))

module.exports = router

