import { NextResponse } from "next/server"
import { requireRole } from "@/lib/auth/session"
import { getAnnualPlan, getAnnualPlansMeta } from "@/lib/annual-plans-db"
import { ANNUAL_PLANS } from "@/lib/annual-plans"

/**
 * GET /api/annual-plans/[subjectId] — tek dersin planını döndürür.
 *
 * Öğretmen/veli/öğrenci tüm 7 dersi değil, sadece seçtiği dersi çeker.
 * Response ~1-2KB (tüm plan 6.7KB'den). Dönem boyunca statik olduğundan
 * `unstable_cache` ile 1 saat cache'lenir; admin PUT'ta revalidateTag bozar.
 *
 * Roller: PARENT, TEACHER, STUDENT, ADMIN (GET /api/annual-plans ile aynı).
 *
 * NOT: Bu endpoint sadece okuma. Admin edit yine /api/annual-plans (PUT) ile
 * tüm diziyi yazar.
 */
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ subjectId: string }> }
) {
  const denied = await requireRole(["PARENT", "TEACHER", "STUDENT", "ADMIN"])
  if (denied) return denied

  const { subjectId } = await params

  // subjectId geçerli mi? Statik listede var mı kontrol et (enjeksiyon önlemi)
  const exists = ANNUAL_PLANS.some((s) => s.id === subjectId)
  if (!exists) {
    return NextResponse.json({ error: "Geçersiz ders ID" }, { status: 404 })
  }

  // Cache'li tek ders okuması (DB → fallback statik)
  const subject = await getAnnualPlan(subjectId)
  if (!subject) {
    return NextResponse.json({ error: "Ders planı bulunamadı" }, { status: 404 })
  }

  const meta = await getAnnualPlansMeta()

  return NextResponse.json({ subject, meta })
}
