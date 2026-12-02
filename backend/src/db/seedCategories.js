/**
 * Default PeopleRam categories (SRS: PC fixe, Gaming, Portable).
 * seedCategories() only inserts the ones that are missing, so it can run several times.
 */
import Category from '../models/category.model.js'

export const DEFAULT_CATEGORIES = [
  { name: 'PC fixe', usage: 'desktop', description: 'DIMM modules for desktop PCs' },
  { name: 'Gaming', usage: 'gaming', description: 'High-frequency DIMM kits for gaming PCs' },
  { name: 'Portable', usage: 'laptop', description: 'SO-DIMM modules for laptops' }
]

export async function seedCategories () {
  let inserted = 0
  for (const category of DEFAULT_CATEGORIES) {
    const exists = await Category.exists({ name_key: category.name.toLowerCase(), is_active: true })
    if (!exists) {
      await Category.create(category)
      inserted++
    }
  }
  return inserted
}
