import { getDb } from "@/lib/mongodb"
import { ANNUAL_PLANS, type SubjectPlan } from "@/lib/annual-plans"
import { unstable_cache, revalidateTag } from "next/cache"

/**
 * Yıllık planlar veri katmanı — tek MongoDB doc (`annualPlans` koleksiyonu).
 *
 * Şema (Nebula kararı "A"): tüm dersler + temalar tek dokümanda. Idempotent
 * upsert. `scripts/seed-annual-plans.mjs` ilk veriyi yükler; admin edit modu
 * `saveAnnualPlans()` ile günceller.
 *
 *   { _id: "current", version: number, year: string, updatedAt: Date, subjects: SubjectPlan[] }
 *
 * Cache: ders bazında `getAnnualPlan(subjectId)` `unstable_cache` ile cache'lenir
 * (dönem boyunca statik veri). Admin `saveAnnualPlans()` yaptığında `revalidateTag`
 * tüm ders cache'lerini bozar. v16: `revalidateTag(tag, "max")` — 2 argüman.
 */

const COLL = "annualPlans"
const DOC_ID = "current"

/** Ders cache tag'i — invalidate için kullanılır */
export function annualPlanTag(subjectId: string) {
  return `annual-plan-${subjectId}`
}

/** Tüm dersleri kapsayan ana tag — admin PUT'ta hepsini bozar */
const ANNUAL_PLAN_ALL_TAG = "annual-plans-all"

/** Cache süresi: 1 saat. Veri dönem boyunca statik; admin edit'te hemen bozulur. */
const CACHE_TTL = 3600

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
 * Tek dersin planını DB'den okur (cache'li). Öğretmen/veli/öğrenci sayfası
 * tüm 7 dersi değil, sadece seçtiği dersi çeker → küçük response (~1-2KB),
 * dönem boyunca cache'li.
 *
 * Cache: `unstable_cache`, key=subjectId, revalidate=1 saat, tag ile invalidate.
 * DB'ye erişilemezse statik ANNUAL_PLANS'tan fallback (geliştirme güvenliği).
 *
 * NOT: Bu fonksiyon `unstable_cache`'e sarılmış iç fonksiyonu çağırır.
 * `subjectId` cache key'in parçası olduğundan her ders ayrı cache'lenir.
 */
async function fetchSubjectFromDb(subjectId: string): Promise<SubjectPlan | null> {
  try {
    const db = await getDb()
    const doc = await db.collection<AnnualPlanDoc>(COLL).findOne({ _id: DOC_ID })
    if (!doc) {
      // DB boş — statik fallback
      return ANNUAL_PLANS.find((s) => s.id === subjectId) ?? null
    }
    return doc.subjects.find((s) => s.id === subjectId) ?? null
  } catch {
    return ANNUAL_PLANS.find((s) => s.id === subjectId) ?? null
  }
}

// unstable_cache sarmalayıcı — subjectId key + tag ile.
// keyParts: [subjectId] → her ders ayrı cache girişi.
const getCachedSubject = unstable_cache(
  (subjectId: string) => fetchSubjectFromDb(subjectId),
  ["annual-plan-subject"],
  {
    tags: [ANNUAL_PLAN_ALL_TAG],
    revalidate: CACHE_TTL,
  }
)

export async function getAnnualPlan(subjectId: string): Promise<SubjectPlan | null> {
  // subjectId cache key'in parçası — tag'leri de ekle ki invalidate edilebilsin
  // Not: unstable_cache keyParts olarak tanımlanır ama subjectId argüman olarak
  // geçildiğinde zaten cache key'e dahil edilir. Ek tag tek başına yeterli.
  return getCachedSubject(subjectId)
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
  // v16: revalidateTag 2 argüman ister (tag, cacheLife profile).
  // "max" cacheLife → bu profile ile cache'lenen tüm girişleri bozar.
  // Tüm ders cache'lerini tek tag ile bozarız (ANNUAL_PLAN_ALL_TAG).
  try {
    revalidateTag(ANNUAL_PLAN_ALL_TAG, "max")
  } catch {
    // revalidateTag yalnızca request context'inde çalışır; seed script gibi
    // context dışı çağrılarda sessizce geç (cache zaten orada değildir).
  }
}
