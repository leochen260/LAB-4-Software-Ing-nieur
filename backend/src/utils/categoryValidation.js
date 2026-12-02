/**
 * Pure validation helpers for RAM module categories (no Express, no MongoDB).
 * usage is one of USAGES: desktop (PC fixe), laptop (portable) or gaming.
 */
export const USAGES = ['desktop', 'laptop', 'gaming']

/**
 * Returns an error message, or null when the category is valid.
 */
export function validateCategory (category) {
  if (!category || typeof category !== 'object') {
    return 'body must be a JSON object'
  }
  if (typeof category.name !== 'string' || category.name.trim() === '') {
    return 'name is required and must be a non-empty string'
  }
  if (!USAGES.includes(category.usage)) {
    return `usage is required and must be one of: ${USAGES.join(', ')}`
  }
  if (category.description !== undefined && typeof category.description !== 'string') {
    return 'description must be a string'
  }
  return null
}

/**
 * Keeps only the fields a client may set (id, is_active and timestamps are ignored).
 */
export function pickCategoryFields (body = {}) {
  const fields = {}
  for (const key of ['name', 'usage', 'description']) {
    if (body[key] !== undefined) fields[key] = body[key]
  }
  return fields
}
