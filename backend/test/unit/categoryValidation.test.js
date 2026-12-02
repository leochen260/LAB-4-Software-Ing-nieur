import { describe, it, expect } from 'vitest'
import { validateCategory, pickCategoryFields, USAGES } from '../../src/utils/categoryValidation.js'

describe('validateCategory', () => {
  it('accepts a valid category', () => {
    expect(validateCategory({ name: 'DDR3', usage: 'desktop', description: 'Legacy' })).toBeNull()
    expect(validateCategory({ name: 'DDR3', usage: 'laptop' })).toBeNull()
  })

  it('rejects a body that is not an object', () => {
    expect(validateCategory(undefined)).toBe('body must be a JSON object')
    expect(validateCategory('DDR3')).toBe('body must be a JSON object')
  })

  it('rejects a missing, empty or non-string name', () => {
    const msg = 'name is required and must be a non-empty string'
    expect(validateCategory({ usage: 'desktop' })).toBe(msg)
    expect(validateCategory({ name: '   ', usage: 'desktop' })).toBe(msg)
    expect(validateCategory({ name: 42, usage: 'desktop' })).toBe(msg)
  })

  it('rejects a missing or unknown usage', () => {
    const msg = `usage is required and must be one of: ${USAGES.join(', ')}`
    expect(USAGES).toEqual(['desktop', 'laptop', 'gaming'])
    expect(validateCategory({ name: 'DDR3' })).toBe(msg)
    expect(validateCategory({ name: 'DDR3', usage: 'server' })).toBe(msg)
  })

  it('rejects a description that is not a string', () => {
    expect(validateCategory({ name: 'DDR3', usage: 'gaming', description: 1 })).toBe('description must be a string')
  })
})

describe('pickCategoryFields', () => {
  it('keeps only name, usage and description', () => {
    const body = { _id: 'x', id: 3, is_active: false, name: 'DDR5', usage: 'gaming', description: 'Fast', createdAt: 'now' }
    expect(pickCategoryFields(body)).toEqual({ name: 'DDR5', usage: 'gaming', description: 'Fast' })
  })

  it('skips fields that are not sent and handles a missing body', () => {
    expect(pickCategoryFields({ description: 'Only this' })).toEqual({ description: 'Only this' })
    expect(pickCategoryFields()).toEqual({})
  })
})
