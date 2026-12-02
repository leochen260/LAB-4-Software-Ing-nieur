/**
 * Business logic for /api/categories: validation, database access and responses.
 */
import mongoose from 'mongoose'
import Category from '../models/category.model.js'
import { validateCategory, pickCategoryFields } from '../utils/categoryValidation.js'

const NOT_FOUND = { error: 'Category not found' }
const DUPLICATE = { error: 'A category with this name already exists' }

function findActiveById (id) {
  if (!mongoose.isValidObjectId(id)) return null
  return Category.findById(id).active()
}

function isDuplicateKey (err) {
  return err?.code === 11000
}

export async function listCategories (req, res, next) {
  try {
    const categories = await Category.find().active().byUsage(req.query.usage).sort({ name: 1 })
    res.status(200).json(categories)
  } catch (err) {
    next(err)
  }
}

export async function getCategory (req, res, next) {
  try {
    const category = await findActiveById(req.params.id)
    if (!category) return res.status(404).json(NOT_FOUND)
    res.status(200).json(category)
  } catch (err) {
    next(err)
  }
}

export async function createCategory (req, res, next) {
  try {
    const fields = pickCategoryFields(req.body)
    const error = validateCategory(fields)
    if (error) return res.status(400).json({ error })

    const created = await Category.create(fields)
    res.status(201).json(created)
  } catch (err) {
    if (isDuplicateKey(err)) return res.status(409).json(DUPLICATE)
    next(err)
  }
}

export async function updateCategory (req, res, next) {
  try {
    const category = await findActiveById(req.params.id)
    if (!category) return res.status(404).json(NOT_FOUND)

    category.set(pickCategoryFields(req.body))
    const error = validateCategory(category.toObject())
    if (error) return res.status(400).json({ error })

    await category.save()
    res.status(200).json(category)
  } catch (err) {
    if (isDuplicateKey(err)) return res.status(409).json(DUPLICATE)
    next(err)
  }
}

export async function deleteCategory (req, res, next) {
  try {
    const category = await findActiveById(req.params.id)
    if (!category) return res.status(404).json(NOT_FOUND)

    category.is_active = false
    await category.save()
    res.status(204).end()
  } catch (err) {
    next(err)
  }
}
