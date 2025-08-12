const express = require('express')
const asyncHandler = require('express-async-handler')
const Driver = require('../models/Driver')

const router = express.Router()

router.get('/', asyncHandler(async (req, res) => {
  const drivers = await Driver.find().lean()
  res.json(drivers)
}))

router.post('/', asyncHandler(async (req, res) => {
  const { name, shift_hours, past_week_hours } = req.body
  if (!name || shift_hours == null) return res.status(400).json({ message: 'name and shift_hours required' })
  const d = new Driver({ name, shift_hours, past_week_hours: past_week_hours || '' })
  await d.save()
  res.status(201).json(d)
}))

router.delete('/:id', asyncHandler(async (req, res) => {
  await Driver.findByIdAndDelete(req.params.id)
  res.json({ ok: true })
}))

module.exports = router
