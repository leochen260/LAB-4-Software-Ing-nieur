/**
 * Starts an in-memory MongoDB for integration tests, so they never touch Atlas
 * and run the same way locally and in CI.
 */
import mongoose from 'mongoose'
import { MongoMemoryServer } from 'mongodb-memory-server'

let server

export async function startMemoryDb () {
  server = await MongoMemoryServer.create()
  await mongoose.connect(server.getUri(), { dbName: 'peopleram-test' })
  await mongoose.connection.syncIndexes()
}

export async function clearMemoryDb () {
  const collections = await mongoose.connection.db.collections()
  await Promise.all(collections.map(c => c.deleteMany({})))
}

export async function stopMemoryDb () {
  await mongoose.disconnect()
  await server?.stop()
}
