/**
 * App entrypoint.
 * We keep the HTTP listener separate from the Express app instance so
 * tests can import `app` without opening a real port.
 * The server only starts once the MongoDB connection is open.
 */
import app from './app.js'
import { connectToDb } from './db/mongo.js'

const PORT = process.env.PORT || 3000

export async function start () {
  await connectToDb()
  app.listen(PORT, () => {
    console.log(`API running at http://localhost:${PORT}`)
  })
}

start().catch(err => {
  console.error('Failed to start the API:', err.message)
  process.exitCode = 1
})
