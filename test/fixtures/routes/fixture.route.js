// Route module used by test/unit/appLoading.test.js
import { Router } from 'express'

const router = Router()
router.get('/fixture', (_req, res) => res.json({ mounted: true }))

export default router
