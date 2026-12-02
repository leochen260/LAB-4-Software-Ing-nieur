/**
 * MongoDB Atlas connection (Lab 7).
 * Mongoose opens one shared connection; models use it automatically.
 * The URI comes from MONGO_URI in .env (never committed).
 */
import mongoose from 'mongoose'
import dotenv from 'dotenv'

dotenv.config({ quiet: true })

export async function connectToDb (uri = process.env.MONGO_URI) {
  if (!uri) {
    throw new Error('MONGO_URI is not set: add it to your .env file')
  }
  await mongoose.connect(uri)
  console.log('Connected to MongoDB:', mongoose.connection.name)
  return mongoose.connection
}

export function getDb () {
  return mongoose.connection.db
}

export async function disconnectFromDb () {
  await mongoose.disconnect()
}
