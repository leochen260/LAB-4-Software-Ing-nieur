import { beforeEach, afterEach, describe, it, expect, vi } from 'vitest'
import app from '../../src/app.js'
import { connectToDb } from '../../src/db/mongo.js'

vi.mock('../../src/app.js', () => ({ default: { listen: vi.fn() } }))
vi.mock('../../src/db/mongo.js', () => ({ connectToDb: vi.fn() }))

const flush = () => new Promise(resolve => setTimeout(resolve, 0))

describe('server entrypoint', () => {
  beforeEach(() => {
    vi.resetModules()
    vi.clearAllMocks()
    vi.spyOn(console, 'log').mockImplementation(() => {})
    vi.spyOn(console, 'error').mockImplementation(() => {})
    connectToDb.mockResolvedValue()
    app.listen.mockImplementation((_port, ready) => { ready() })
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    process.exitCode = undefined
  })

  it('connects to MongoDB, then listens on port 3000 by default', async () => {
    vi.stubEnv('PORT', '')
    await import('../../src/index.js')
    await flush()
    expect(connectToDb).toHaveBeenCalled()
    expect(app.listen).toHaveBeenCalledWith(3000, expect.any(Function))
    expect(console.log).toHaveBeenCalledWith('API running at http://localhost:3000')
  })

  it('uses the configured PORT and logs it', async () => {
    vi.stubEnv('PORT', '4123')
    await import('../../src/index.js')
    await flush()
    expect(app.listen).toHaveBeenCalledWith('4123', expect.any(Function))
    expect(console.log).toHaveBeenCalledWith('API running at http://localhost:4123')
  })

  it('does not listen and exits with an error when the database is unreachable', async () => {
    connectToDb.mockRejectedValue(new Error('bad auth'))
    await import('../../src/index.js')
    await flush()
    expect(app.listen).not.toHaveBeenCalled()
    expect(console.error).toHaveBeenCalledWith('Failed to start the API:', 'bad auth')
    expect(process.exitCode).toBe(1)
  })
})
