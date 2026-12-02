/**
 * Direct-import tests for the doctors router.
 * Routes auto-mounted by app.js are loaded with require(), which the coverage
 * tool measures incorrectly, so this file imports the router itself.
 */
import { describe, it, expect } from 'vitest'
import express from 'express'
import request from 'supertest'
import router from '../src/routes/auto/doctors.route.js'

function createApp () {
  const app = express()
  app.use(express.json())
  app.use('/', router)
  return app
}

describe('doctors route (direct import)', () => {
  it('GET /api/doctors returns the initial doctors', async () => {
    const res = await request(createApp()).get('/api/doctors')

    expect(res.status).toBe(200)
    expect(res.body).toContainEqual({ id: 1, name: 'Dr. Sarah Lee', specialty: 'Cardiology' })
  })

  it('POST /api/doctors creates a doctor with a new id', async () => {
    const res = await request(createApp())
      .post('/api/doctors')
      .send({ name: 'Dr. Julie', specialty: 'Neurology' })

    expect(res.status).toBe(201)
    expect(res.body).toMatchObject({ name: 'Dr. Julie', specialty: 'Neurology' })
    expect(res.body.id).toBeGreaterThan(2)
  })

  it('POST /api/doctors returns 400 when a field is missing', async () => {
    const res = await request(createApp())
      .post('/api/doctors')
      .send({ name: 'Dr. Julie' })

    expect(res.status).toBe(400)
    expect(res.body).toEqual({ error: 'Missing required fields' })
  })

  it('PUT /api/doctors/:id updates the active flag', async () => {
    const app = createApp()
    const res = await request(app).put('/api/doctors/2').send({ active: false })

    expect(res.status).toBe(200)
    expect(res.body).toMatchObject({ id: 2, active: false })

    const list = await request(app).get('/api/doctors')
    expect(list.body.find((d) => d.id === 2).active).toBe(false)
  })

  it('PUT /api/doctors/:id returns 400 when active is not a boolean', async () => {
    const res = await request(createApp()).put('/api/doctors/1').send({ active: 'no' })

    expect(res.status).toBe(400)
    expect(res.body).toEqual({ error: 'active must be a boolean' })
  })

  it('PUT /api/doctors/:id returns 400 when the body is empty', async () => {
    const res = await request(createApp()).put('/api/doctors/1')

    expect(res.status).toBe(400)
  })

  it('PUT /api/doctors/:id returns 404 for an unknown or invalid id', async () => {
    const unknown = await request(createApp()).put('/api/doctors/999').send({ active: true })
    const invalid = await request(createApp()).put('/api/doctors/abc').send({ active: true })

    expect(unknown.status).toBe(404)
    expect(unknown.body).toEqual({ error: 'Doctor not found' })
    expect(invalid.status).toBe(404)
  })

  it('DELETE /api/doctors/:id removes the doctor', async () => {
    const app = createApp()
    const created = await request(app)
      .post('/api/doctors')
      .send({ name: 'Dr. Temp', specialty: 'Radiology' })

    const res = await request(app).delete(`/api/doctors/${created.body.id}`)
    expect(res.status).toBe(204)

    const list = await request(app).get('/api/doctors')
    expect(list.body.some((d) => d.id === created.body.id)).toBe(false)
  })

  it('DELETE /api/doctors/:id returns 404 for an unknown id', async () => {
    const res = await request(createApp()).delete('/api/doctors/999')

    expect(res.status).toBe(404)
    expect(res.body).toEqual({ error: 'Doctor not found' })
  })

  it('POST /api/doctors keeps ids unique after a DELETE', async () => {
    const app = createApp()
    const a = await request(app).post('/api/doctors').send({ name: 'A', specialty: 'X' })
    const b = await request(app).post('/api/doctors').send({ name: 'B', specialty: 'X' })
    await request(app).delete(`/api/doctors/${a.body.id}`)
    const c = await request(app).post('/api/doctors').send({ name: 'C', specialty: 'X' })

    expect(c.body.id).not.toBe(b.body.id)
  })
})
