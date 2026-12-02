/**
 * Integration tests for /api/categories: Express → routes → controller →
 * Mongoose model → MongoDB (in-memory server).
 *
 * app.js loads routes with require(), which the coverage tool measures on a
 * separate copy of the modules. Most requests therefore go through `api`, an
 * Express app built from the imported router; the first test uses the real app.
 */
import express from 'express'
import request from 'supertest'
import { describe, it, expect, beforeAll, beforeEach, afterAll, vi } from 'vitest'
import app from '../../src/app.js'
import router from '../../src/routes/auto/categories.route.js'
import Category from '../../src/models/category.model.js'
import { seedCategories, DEFAULT_CATEGORIES } from '../../src/db/seedCategories.js'
import { errorHandler } from '../../src/utils/errorHandler.js'
import { startMemoryDb, clearMemoryDb, stopMemoryDb } from '../helpers/memoryDb.js'

const api = express().use(express.json()).use(router).use(errorHandler)
const UNKNOWN_ID = '507f1f77bcf86cd799439011'

beforeAll(startMemoryDb, 120_000)
afterAll(stopMemoryDb)
beforeEach(clearMemoryDb)

async function createCategory (body) {
  return request(api).post('/api/categories').send(body)
}

describe('Categories API (integration)', () => {
  it('mounts the five CRUD routes', () => {
    const routes = router.stack.map(l => `${Object.keys(l.route.methods)[0]} ${l.route.path}`)
    expect(routes).toEqual([
      'get /api/categories',
      'get /api/categories/:id',
      'post /api/categories',
      'put /api/categories/:id',
      'delete /api/categories/:id'
    ])
  })

  it('creates a category and then returns it in the list (full app)', async () => {
    const createRes = await request(app).post('/api/categories').send({ name: '  Server ECC  ', usage: 'desktop' })
    expect(createRes.status).toBe(201)
    expect(createRes.body).toHaveProperty('_id')
    expect(createRes.body).toMatchObject({ name: 'Server ECC', usage: 'desktop', description: '', is_active: true })
    expect(createRes.body).not.toHaveProperty('name_key')

    const listRes = await request(app).get('/api/categories')
    expect(listRes.status).toBe(200)
    expect(listRes.body).toHaveLength(1)
    expect(listRes.body[0].name).toBe('Server ECC')
    expect(await Category.countDocuments()).toBe(1)
  })

  it('ignores fields the client may not set', async () => {
    const res = await createCategory({ name: 'Gaming', usage: 'gaming', is_active: false, _id: UNKNOWN_ID })
    expect(res.status).toBe(201)
    expect(res.body.is_active).toBe(true)
    expect(res.body._id).not.toBe(UNKNOWN_ID)
  })

  it('lists categories sorted by name and filters on usage', async () => {
    await seedCategories()
    const all = await request(api).get('/api/categories')
    expect(all.body.map(c => c.name)).toEqual(['Gaming', 'PC fixe', 'Portable'])

    const laptops = await request(api).get('/api/categories?usage=laptop')
    expect(laptops.body.map(c => c.name)).toEqual(['Portable'])
  })

  it('gets one category by id, 404 for an unknown or malformed id', async () => {
    const { body } = await createCategory({ name: 'Portable', usage: 'laptop' })

    const found = await request(api).get(`/api/categories/${body._id}`)
    expect(found.status).toBe(200)
    expect(found.body).toMatchObject({ _id: body._id, name: 'Portable' })

    expect((await request(api).get(`/api/categories/${UNKNOWN_ID}`)).status).toBe(404)
    const malformed = await request(api).get('/api/categories/1')
    expect(malformed.status).toBe(404)
    expect(malformed.body).toEqual({ error: 'Category not found' })
  })

  it('updates, then soft deletes a category', async () => {
    const { body } = await createCategory({ name: 'Server', usage: 'desktop' })

    const updated = await request(api).put(`/api/categories/${body._id}`).send({ description: 'ECC RDIMM', is_active: false })
    expect(updated.status).toBe(200)
    expect(updated.body).toMatchObject({ name: 'Server', description: 'ECC RDIMM', is_active: true })

    expect((await request(api).delete(`/api/categories/${body._id}`)).status).toBe(204)
    expect((await request(api).get(`/api/categories/${body._id}`)).status).toBe(404)
    expect((await request(api).get('/api/categories')).body).toEqual([])

    // Soft delete: the document is still in MongoDB
    const stored = await Category.findById(body._id)
    expect(stored.is_active).toBe(false)
  })

  it('returns 400 for an invalid body on create and update', async () => {
    const missingName = await createCategory({ usage: 'gaming' })
    expect(missingName.status).toBe(400)
    expect(missingName.body.error).toMatch(/name/)

    expect((await createCategory({ name: 'Server', usage: 'server' })).status).toBe(400)

    const { body } = await createCategory({ name: 'Gaming', usage: 'gaming' })
    const badUpdate = await request(api).put(`/api/categories/${body._id}`).send({ usage: 'server' })
    expect(badUpdate.status).toBe(400)
    expect(badUpdate.body.error).toMatch(/usage/)
  })

  it('returns 404 when updating or deleting an unknown category', async () => {
    expect((await request(api).put(`/api/categories/${UNKNOWN_ID}`).send({ name: 'X' })).status).toBe(404)
    expect((await request(api).delete(`/api/categories/${UNKNOWN_ID}`)).status).toBe(404)
  })

  it('returns 409 for a duplicate name, case-insensitive', async () => {
    await createCategory({ name: 'Gaming', usage: 'gaming' })
    const { body: portable } = await createCategory({ name: 'Portable', usage: 'laptop' })

    const duplicate = await createCategory({ name: 'gaming', usage: 'desktop' })
    expect(duplicate.status).toBe(409)
    expect(duplicate.body).toEqual({ error: 'A category with this name already exists' })

    const rename = await request(api).put(`/api/categories/${portable._id}`).send({ name: 'GAMING' })
    expect(rename.status).toBe(409)
  })

  it('allows reusing the name of a deleted category', async () => {
    const { body } = await createCategory({ name: 'DDR3', usage: 'desktop' })
    await request(api).delete(`/api/categories/${body._id}`)

    const again = await createCategory({ name: 'DDR3', usage: 'desktop' })
    expect(again.status).toBe(201)
  })

  it('seeds the default categories only once', async () => {
    expect(await seedCategories()).toBe(DEFAULT_CATEGORIES.length)
    expect(await seedCategories()).toBe(0)
    expect(await Category.countDocuments()).toBe(DEFAULT_CATEGORIES.length)
  })

  it('passes database errors to the global error handler (500)', async () => {
    vi.spyOn(Category, 'find').mockImplementation(() => { throw new Error('db down') })
    vi.spyOn(Category, 'findById').mockImplementation(() => { throw new Error('db down') })
    vi.spyOn(Category, 'create').mockRejectedValue(new Error('db down'))

    const responses = await Promise.all([
      request(api).get('/api/categories'),
      request(api).get(`/api/categories/${UNKNOWN_ID}`),
      createCategory({ name: 'X', usage: 'gaming' }),
      request(api).put(`/api/categories/${UNKNOWN_ID}`).send({ name: 'X' }),
      request(api).delete(`/api/categories/${UNKNOWN_ID}`)
    ])
    for (const res of responses) {
      expect(res.status).toBe(500)
      expect(res.body).toEqual({ error: true, message: 'db down' })
    }
  })

  it('returns 500 when saving an update or a delete fails', async () => {
    const { body } = await createCategory({ name: 'Gaming', usage: 'gaming' })
    vi.spyOn(Category.prototype, 'save').mockRejectedValue(new Error('write failed'))

    expect((await request(api).put(`/api/categories/${body._id}`).send({ description: 'x' })).status).toBe(500)
    expect((await request(api).delete(`/api/categories/${body._id}`)).status).toBe(500)
  })
})
