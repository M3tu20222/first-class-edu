import { MongoClient, Db } from 'mongodb'

if (!process.env.DATABASE_URL) {
  throw new Error('Please add your Mongo URI to .env.local')
}

const uri = process.env.DATABASE_URL
const options = {}

let client: MongoClient
let clientPromise: Promise<MongoClient>

if (process.env.NODE_ENV === 'development') {
  // In development mode, use a global variable so that the value
  // is preserved across module reloads caused by HMR (Hot Module Replacement).
  let globalWithMongo = global as typeof globalThis & {
    _mongoClientPromise?: Promise<MongoClient>
  }

  if (!globalWithMongo._mongoClientPromise) {
    client = new MongoClient(uri, options)
    globalWithMongo._mongoClientPromise = client.connect()
  }
  clientPromise = globalWithMongo._mongoClientPromise
} else {
  // In production mode, it's best to not use a global variable.
  client = new MongoClient(uri, options)
  clientPromise = client.connect()
}

export async function getDb(): Promise<Db> {
  const client = await clientPromise
  const db = client.db()
  await ensureIndexes(db)
  return db
}

/**
 * Kritik sorgu index'lerini idempotent olarak oluştur (Faz 6).
 * İlk bağlantıda bir kez çalışır (global flag ile). Hata olursa sessiz geçer
 * (index'ler performans içindir, fonksiyonelliği bozmaz).
 */
const globalWithIndexFlag = global as typeof globalThis & { _orchestraIndexed?: boolean }
async function ensureIndexes(db: Db): Promise<void> {
  if (globalWithIndexFlag._orchestraIndexed) return
  globalWithIndexFlag._orchestraIndexed = true
  try {
    await Promise.all([
      db.collection('childProfiles').createIndex({ parentId: 1 }),
      db.collection('gameSessions').createIndex({ childProfileId: 1, playedAt: -1 }),
      db.collection('gameSessions').createIndex({ childProfileId: 1, gameId: 1 }),
      db.collection('dailyQuests').createIndex(
        { childProfileId: 1, date: 1 },
        { unique: true }
      ),
      db.collection('schoolClasses').createIndex({ teacherId: 1 }),
      db.collection('schoolClasses').createIndex({ code: 1 }, { unique: true }),
      db.collection('assignments').createIndex({ classId: 1 }),
      // Tam metin arama (rozet/rapor arama)
      db.collection('gameSessions').createIndex({ gameId: 'text', subject: 'text' }),
    ])
  } catch {
    // index oluşturma hatası kritik değil
  }
}

export default clientPromise
