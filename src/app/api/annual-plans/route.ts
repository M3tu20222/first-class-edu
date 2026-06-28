import { NextResponse } from "next/server"
import { requireRole } from "@/lib/auth/session"
import { parseBody, annualPlansSchema } from "@/lib/validate"
import { getAnnualPlans, getAnnualPlansMeta, saveAnnualPlans } from "@/lib/annual-plans-db"

/**
 * /api/annual-plans — yıllık planlar.
 *
 * GET  → giriş yapmış herkes (veli/öğretmen/öğrenci/admin) okur.
 *        proxy.ts sayfa kilidini yapar; bu API ek katman olarak tüm rolleri
 *        kabul eder (sayfa içi fetch). Planı döner.
 * PUT  → sadece ADMIN. Tüm planı idempotent yazar (inline edit modu).
 *        Zod ile doğrular; son yazılan kazanır.
 */

/** GET /api/annual-plans — plan (+ meta) döner */
export async function GET() {
  const denied = await requireRole(["PARENT", "TEACHER", "STUDENT", "ADMIN"])
  if (denied) return denied

  const [subjects, meta] = await Promise.all([getAnnualPlans(), getAnnualPlansMeta()])
  return NextResponse.json({ subjects, meta })
}

/** PUT /api/admin/annual-plans { subjects } — tüm planı güncelle (ADMIN) */
export async function PUT(req: Request) {
  const denied = await requireRole(["ADMIN"])
  if (denied) return denied

  const parsed = await parseBody(req, annualPlansSchema)
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 })

  await saveAnnualPlans(parsed.data.subjects)
  const meta = await getAnnualPlansMeta()
  return NextResponse.json({ ok: true, meta })
}
