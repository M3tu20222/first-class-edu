import { NextResponse } from "next/server"
import { getSessionUser } from "@/lib/auth/session"
import { getClassReport } from "@/lib/classes"

/** GET /api/teacher/classes/[id] — sınıf raporu (üyeler + ödevler) */
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser()
  if (!user || user.role !== "TEACHER") {
    return NextResponse.json({ error: "Yetkisiz" }, { status: 401 })
  }
  const { id } = await params
  const report = await getClassReport(user.id, id)
  if (!report) return NextResponse.json({ error: "Bulunamadı" }, { status: 404 })
  return NextResponse.json(report)
}
