// ============================================================================
//  ANNUAL PLANS SEED — yıllık planları DB'ye yükler (idempotent upsert).
// ----------------------------------------------------------------------------
//  Çalıştır:  npm run seed:plans
//
//  Veri kaynağı: src/lib/annual-plans.ts → tek doğruluk kaynağı.
//  Node v22+ native TS strip ile okur (tsx/ts-node gerekmez).
//  Hedef koleksiyon: "annualPlans" (tek doc, _id: "current").
//
//  Admin edit modu sonradan DB'yi günceller; bu script ilk kurulum +
//  "fabrika ayarlarına dön" için kullanılır.
// ============================================================================

import { MongoClient } from "mongodb"
import dotenv from "dotenv"

dotenv.config({ path: ".env.local" })
dotenv.config({ path: ".env" })

const uri = process.env.DATABASE_URL
if (!uri) {
  console.error("✗ DATABASE_URL yok. .env.local dosyanı kontrol et.")
  process.exit(1)
}

// annual-plans.ts'ten veriyi oku (native TS strip, path alias destekli)
const { ANNUAL_PLANS } = await import("../src/lib/annual-plans.ts")

const client = new MongoClient(uri)

try {
  await client.connect()
  const coll = client.db().collection("annualPlans")

  const now = new Date()
  const result = await coll.updateOne(
    { _id: "current" },
    {
      $set: { subjects: ANNUAL_PLANS, updatedAt: now },
      $setOnInsert: { _id: "current", year: "2025-2026" },
      $inc: { version: 1 },
    },
    { upsert: true }
  )

  const totalThemes = ANNUAL_PLANS.reduce((n, s) => n + s.themes.length, 0)
  console.log(
    `✓ ${ANNUAL_PLANS.length} ders, ${totalThemes} tema yüklendi ` +
      `(${result.upsertedCount > 0 ? "yeni oluşturuldu" : "güncellendi"}, v? ${now.toISOString()}).`
  )
  console.log("  Sayfa: /yillik-planlar  ·  Admin edit: /yillik-planlar (edit modu)")
} catch (err) {
  console.error("✗ Seed başarısız:", err?.message ?? err)
  process.exitCode = 1
} finally {
  await client.close()
}
