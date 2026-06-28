// ============================================================================
//  ADMIN SEED — tek seferlik ADMIN kullanıcısı oluşturur (idempotent).
// ----------------------------------------------------------------------------
//  Çalıştır:  npm run seed:admin
//  veya özel kimlikle:
//    ADMIN_EMAIL=x@y.com ADMIN_PASSWORD=gizli node scripts/seed-admin.mjs
//
//  Şifre bcrypt ile hash'lenip saklanır (auth/config.ts ile uyumlu).
//  Eski düz-metin kayıtlar ilk girişte otomatik hash'e yükseltilir.
//
//  Kullanıcı koleksiyonu: "User" (auth/config.ts ile birebir aynı).
// ============================================================================

import { MongoClient } from "mongodb"
import bcrypt from "bcryptjs"
import dotenv from "dotenv"

// .env.local önce (override), sonra .env — Next ile aynı öncelik
dotenv.config({ path: ".env.local" })
dotenv.config({ path: ".env" })

// Kimlik bilgileri .env.local'dan okunur (git'e gitmez). Script'te sabit şifre YOK.
const EMAIL = process.env.ADMIN_EMAIL
const PASSWORD = process.env.ADMIN_PASSWORD
const NAME = process.env.ADMIN_NAME ?? "Site Yöneticisi"

if (!EMAIL || !PASSWORD) {
  console.error(
    "✗ ADMIN_EMAIL / ADMIN_PASSWORD tanımlı değil.\n" +
      "  .env.local'a ekle ya da: ADMIN_EMAIL=x@y.com ADMIN_PASSWORD=gizli npm run seed:admin"
  )
  process.exit(1)
}

const uri = process.env.DATABASE_URL
if (!uri) {
  console.error("✗ DATABASE_URL yok. .env.local dosyanı kontrol et.")
  process.exit(1)
}

const client = new MongoClient(uri)

try {
  await client.connect()
  const users = client.db().collection("User")

  const now = new Date()
  const hashedPassword = await bcrypt.hash(PASSWORD, 10)
  const result = await users.updateOne(
    { email: EMAIL },
    {
      // Her çalıştırmada güncellenecek alanlar (rol + şifre garanti)
      $set: {
        name: NAME,
        password: hashedPassword, // bcrypt hash — auth ile uyumlu
        role: "ADMIN",
        updatedAt: now,
      },
      // Sadece İLK oluşturmada yazılacak alanlar
      $setOnInsert: {
        email: EMAIL,
        xp: 0,
        level: 1,
        badgeIds: [],
        theme: "auto",
        createdAt: now,
      },
    },
    { upsert: true }
  )

  if (result.upsertedCount > 0) {
    console.log(`✓ ADMIN oluşturuldu: ${EMAIL}`)
  } else {
    console.log(`✓ Mevcut kullanıcı ADMIN olarak güncellendi: ${EMAIL}`)
  }
  console.log("  Giriş: /auth/login → bu e-posta + şifre ile.")
} catch (err) {
  console.error("✗ Seed başarısız:", err?.message ?? err)
  process.exitCode = 1
} finally {
  await client.close()
}
