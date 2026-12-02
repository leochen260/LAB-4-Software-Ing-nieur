/**
 * Inserts the default categories into the database set in MONGO_URI.
 * Usage: npm run seed
 */
import { connectToDb, disconnectFromDb } from '../src/db/mongo.js'
import { seedCategories } from '../src/db/seedCategories.js'

async function main () {
  try {
    await connectToDb()
    const inserted = await seedCategories()
    console.log(`Seed done: ${inserted} categor${inserted === 1 ? 'y' : 'ies'} inserted`)
  } catch (err) {
    console.error('Seed failed:', err.message)
    process.exitCode = 1
  } finally {
    await disconnectFromDb()
  }
}

main()
