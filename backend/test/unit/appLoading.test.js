import { afterEach, describe, it, expect, vi } from 'vitest'
import request from 'supertest'

// app.js joins each file name to src/routes/auto, so this prefix points to test/fixtures/routes.
const FIXTURES = '../../../test/fixtures/routes/'

async function loadApp ({ exists, files = [] }) {
  vi.resetModules()
  const readdirSync = vi.fn(() => files)
  vi.doMock('node:fs', () => ({
    default: {
      existsSync: vi.fn(() => exists),
      readdirSync
    }
  }))
  const { default: app } = await import('../../src/app.js')
  return { app, readdirSync }
}

afterEach(() => {
  vi.doUnmock('node:fs')
  vi.resetModules()
})

describe('automatic route discovery', () => {
  it('keeps base routes available when the optional route directory is absent', async () => {
    const { app, readdirSync } = await loadApp({ exists: false })
    expect((await request(app).get('/health')).text).toBe('OK')
    expect((await request(app).get('/version')).status).toBe(404)
    expect(readdirSync).not.toHaveBeenCalled()
  })

  it('loads router default exports and ignores non-route files', async () => {
    const { app } = await loadApp({
      exists: true,
      files: [`${FIXTURES}fixture.route.js`, 'README.md']
    })
    const res = await request(app).get('/fixture')
    expect(res.status).toBe(200)
    expect(res.body).toEqual({ mounted: true })
  })

  it('skips a disabled route module without breaking the application', async () => {
    const { app } = await loadApp({
      exists: true,
      files: [`${FIXTURES}disabled.route.js`]
    })
    expect((await request(app).get('/health')).status).toBe(200)
    expect((await request(app).get('/disabled')).status).toBe(404)
  })
})
