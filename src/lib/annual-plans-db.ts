import { getDb } from "@/lib/mongodb"
import { ANNUAL_PLANS, type SubjectPlan } from "@/lib/annual-plans"

/**
 * Yıllık planlar veri katmanı — tek MongoDB doc (`annualPlans` koleksiyonu).
 *
 * Şema (Nebula kararı "A"): tüm dersler + temalar tek dokümanda. Idempotent
 * upsert. `scripts/seed-annual-plans.mjs` ilk veriyi yükler; admin edit modu
 * `saveAnnualPlans()` ile günceller.
 *
 *   { _id: "current", version: number, year: string, updatedAt: Date, subjects: SubjectPlan[] }
 */

const COLL = "annualPlans"
const DOC_ID = "current"

/** DB doküman tipi (internal). */
interface AnnualPlanDoc {
  _id: string
  version: number
  year: string
  updatedAt: Date
  subjects: SubjectPlan[]
}

/**
 * Yıllık planı DB'den okur. DB boşsa/erişilemezse `annual-plans.ts`'teki
 * statik sabite fallback eder (geliştirme güvenliği — DB olmadan sayfa çalışır).
 */
export async function getAnnualPlans(): Promise<SubjectPlan[]> {
  try {
    const db = await getDb()
    const doc = await db
      .collection<AnnualPlanDoc>(COLL)
      .findOne({ _id: DOC_ID })
    if (doc?.subjects?.length) return doc.subjects
  } catch {
    // DB hatası → fallback (sessiz, sayfa yine çalışır)
  }
  return ANNUAL_PLANS
}

/** Plan sürümü/son güncelleme bilgisi (admin paneli için). */
export async function getAnnualPlansMeta(): Promise<{
  version: number
  year: string
  updatedAt: Date | null
} | null> {
  try {
    const db = await getDb()
    const doc = await db.collection<AnnualPlanDoc>(COLL).findOne({ _id: DOC_ID })
    if (!doc) return null
    return {
      version: doc.version ?? 0,
      year: doc.year ?? "",
      updatedAt: doc.updatedAt ?? null,
    }
  } catch {
    return null
  }
}

/**
 * Yıllık planı idempotent yazar (ADMIN). Tüm `subjects` dizisini değiştirir,
 * version'ı artırır. Son yazılan kazanır — Türkiye'nin düzensiz güncellemelerine
 * uygun (admin yanlış yüklese bile üzerine yazar, bozulmaz).
 *
 * NOT: $inc atomik olduğundan eşzamanlı edit'lerde version çakışmaz; son
 * yazan kazanır (kullanıcının istediği davranış).
 */
export async function saveAnnualPlans(subjects: SubjectPlan[]): Promise<void> {
  const db = await getDb()
  const now = new Date()
  await db.collection<AnnualPlanDoc>(COLL).updateOne(
    { _id: DOC_ID },
    {
      $set: { subjects, updatedAt: now },
      $inc: { version: 1 },
      $setOnInsert: { _id: DOC_ID, year: "2025-2026" },
    },
    { upsert: true }
  )
}
