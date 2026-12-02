/**
 * Express app configuration.
 * Responsibilities:
 *  - Base routes (/, /api, /health)
 *  - Auto-mount all routers in src/routes/auto/*.route.js
 *  - Global error handler (consistent JSON for errors)
 */
import express from 'express'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { errorHandler } from './utils/errorHandler.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()

// Parse JSON request bodies before handling routes
app.use(express.json())

// Simple root + health endpoints
app.get('/', (_req, res) => res.json({ ok: true, message: 'Hello from CI/CD demo 👋' }))
// Same greeting under /api: the React frontend calls it through the Vite proxy
app.get('/api', (_req, res) => res.json({ ok: true, message: 'Hello from CI/CD demo 👋' }))
app.get('/health', (_req, res) => res.status(200).send('OK'))

// Auto-mount all routers placed under src/routes/auto.
// import() (not require) keeps routes in the test runner's module graph,
// so their code and everything they import is measured by coverage.
const autoDir = path.join(__dirname, 'routes', 'auto')
if (fs.existsSync(autoDir)) {
  const files = fs.readdirSync(autoDir).filter(f => f.endsWith('.route.js')).sort()
  for (const f of files) {
    const mod = await import(pathToFileURL(path.join(autoDir, f)).href)
    const router = mod.default
    if (router) app.use('/', router)
  }
}

// Global error middleware last
app.use(errorHandler)

export default app
