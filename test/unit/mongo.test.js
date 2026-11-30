import { beforeEach, describe, it, expect, vi } from 'vitest'
import mongoose from 'mongoose'
import { connectToDb, getDb, disconnectFromDb } from '../../src/db/mongo.js'

describe('MongoDB connection module', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {})
  })

  it('connects with the given URI and logs the database name', async () => {
    const previousName = mongoose.connection.name
    const connect = vi.spyOn(mongoose, 'connect').mockImplementation(async () => {
      mongoose.connection.name = 'peopleram'
      return mongoose
    })

    const connection = await connectToDb('mongodb+srv://user:pass@cluster.example.net/peopleram')

    expect(connect).toHaveBeenCalledWith('mongodb+srv://user:pass@cluster.example.net/peopleram')
    expect(console.log).toHaveBeenCalledWith('Connected to MongoDB:', 'peopleram')
    expect(connection).toBe(mongoose.connection)
    mongoose.connection.name = previousName
  })

  it('throws a clear error when MONGO_URI is missing', async () => {
    const connect = vi.spyOn(mongoose, 'connect')
    await expect(connectToDb('')).rejects.toThrow('MONGO_URI is not set')
    expect(connect).not.toHaveBeenCalled()
  })

  it('exposes the native database handle', () => {
    expect(getDb()).toBe(mongoose.connection.db)
  })

  it('disconnects through mongoose', async () => {
    const disconnect = vi.spyOn(mongoose, 'disconnect').mockResolvedValue()
    await disconnectFromDb()
    expect(disconnect).toHaveBeenCalled()
  })
})
