/**
 * Routes for /api/categories (RAM module categories on PeopleRam, FR-07 / FR-09).
 * Only maps endpoints to the controller; logic lives in category.controller.js.
 *
 * GET    /api/categories?usage=  → active categories, optional usage filter
 * GET    /api/categories/:id     → one active category
 * POST   /api/categories         → creates a category
 * PUT    /api/categories/:id     → updates a category
 * DELETE /api/categories/:id     → soft delete (is_active = false)
 */
import { Router } from 'express'
import {
  listCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory
} from '../../controllers/category.controller.js'

const router = Router()

router.get('/api/categories', listCategories)
router.get('/api/categories/:id', getCategory)
router.post('/api/categories', createCategory)
router.put('/api/categories/:id', updateCategory)
router.delete('/api/categories/:id', deleteCategory)

export default router
