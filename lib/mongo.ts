import { MongoClient, Db, Collection } from 'mongodb'

let client: MongoClient | null = null
let db: Db | null = null

const dbName = process.env.MONGODB_DB || 'security_dashboard'

export async function getDb(): Promise<Db> {
  if (db) return db
  const uri = process.env.MONGODB_URI
  if (!uri) {
    throw new Error('MONGODB_URI is not set')
  }
  client = new MongoClient(uri, {
    retryWrites: true,
    w: 'majority',
    maxPoolSize: 10,
  })
  await client.connect()
  db = client.db(dbName)
  return db
}

export async function getCollection<T = any>(name: string): Promise<Collection<T>> {
  const database = await getDb()
  return database.collection<T>(name)
}

export async function closeDb() {
  if (client) {
    await client.close()
    client = null
    db = null
  }
}
