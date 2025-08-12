const express = require('express')
const asyncHandler = require('express-async-handler')
const Order = require('../models/Order')

const router = express.Router()

router.get('/', asyncHandler(async (req, res) => {
  const orders = await Order.find().lean()
  res.json(orders)
}))

router.post('/', asyncHandler(async (req, res) => {
  const { order_id, value_rs, route_id, delivery_time } = req.body
  if (order_id == null || value_rs == null || route_id == null || !delivery_time) return res.status(400).json({ message: 'missing fields' })
  const o = new Order({ order_id, value_rs, route_id, delivery_time })
  await o.save()
  res.status(201).json(o)
}))

router.delete('/:id', asyncHandler(async (req, res) => {
  await Order.findByIdAndDelete(req.params.id)
  res.json({ ok: true })
}))

module.exports = router

