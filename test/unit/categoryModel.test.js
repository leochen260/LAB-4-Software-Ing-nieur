/**
 * Unit tests for the Category model: middleware and query helpers.
 * No database is needed: validate() and getFilter() run in memory.
 */
import { describe, it, expect } from 'vitest'
import Category from '../../src/models/category.model.js'

describe('Category model', () => {
  it('trims the name and computes name_key before validation', async () => {
    const category = new Category({ name: '  Gaming RGB  ', usage: 'gaming' })
    await category.validate()
    expect(category.name).toBe('Gaming RGB')
    expect(category.name_key).toBe('gaming rgb')
  })

  it('sets default description and is_active', () => {
    const category = new Category({ name: 'Portable', usage: 'laptop' })
    expect(category.description).toBe('')
    expect(category.is_active).toBe(true)
  })

  it('rejects a missing name or an unknown usage', async () => {
    const err = await new Category({ usage: 'server' }).validate().catch(e => e)
    expect(err.errors.name).toBeDefined()
    expect(err.errors.usage).toBeDefined()
  })

  it('hides name_key and __v from the JSON output', () => {
    const json = new Category({ name: 'PC fixe', usage: 'desktop', name_key: 'pc fixe' }).toJSON()
    expect(json).not.toHaveProperty('name_key')
    expect(json).not.toHaveProperty('__v')
    expect(json).toMatchObject({ name: 'PC fixe', usage: 'desktop' })
  })

  it('active() only matches categories that are not deleted', () => {
    expect(Category.find().active().getFilter()).toEqual({ is_active: true })
  })

  it('byUsage() filters on usage only when a value is given', () => {
    expect(Category.find().byUsage('gaming').getFilter()).toEqual({ usage: 'gaming' })
    expect(Category.find().byUsage(undefined).getFilter()).toEqual({})
  })
})
