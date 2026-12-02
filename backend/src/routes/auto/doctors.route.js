/**
 * GET    /api/doctors     → list of all doctors
 * POST   /api/doctors     → adds a doctor from { name, specialty }
 * PUT    /api/doctors/:id → updates the doctor's active flag from { active }
 * DELETE /api/doctors/:id → removes the doctor
 * Doctors use a numeric `id` (not a Mongo `_id`). A doctor without an
 * `active` field is considered active.
 * Data is kept in memory, so it resets when the server restarts.
 */
import { Router } from 'express'
import { doctors } from '../../data/hospital.js'

const router = Router()

function findDoctorIndex (rawId) {
  const id = Number(rawId)
  if (!Number.isInteger(id)) return -1
  return doctors.findIndex((d) => d.id === id)
}

router.get('/api/doctors', (_req, res) => {
  res.status(200).json(doctors)
})

router.post('/api/doctors', (req, res) => {
  const { name, specialty } = req.body
  if (!name || !specialty) {
    return res.status(400).json({ error: 'Missing required fields' })
  }
  // max id + 1, so ids stay unique even after a DELETE
  const nextId = doctors.reduce((max, d) => Math.max(max, d.id), 0) + 1
  const newDoctor = { id: nextId, name, specialty }
  doctors.push(newDoctor)
  res.status(201).json(newDoctor)
})

router.put('/api/doctors/:id', (req, res) => {
  const { active } = req.body ?? {}
  if (typeof active !== 'boolean') {
    return res.status(400).json({ error: 'active must be a boolean' })
  }
  const index = findDoctorIndex(req.params.id)
  if (index === -1) {
    return res.status(404).json({ error: 'Doctor not found' })
  }
  doctors[index].active = active
  res.status(200).json(doctors[index])
})

router.delete('/api/doctors/:id', (req, res) => {
  const index = findDoctorIndex(req.params.id)
  if (index === -1) {
    return res.status(404).json({ error: 'Doctor not found' })
  }
  doctors.splice(index, 1)
  res.status(204).end()
})

export default router
