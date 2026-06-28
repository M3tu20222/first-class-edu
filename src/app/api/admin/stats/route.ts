import { NextResponse } from "next/server"
import { requireRole } from "@/lib/auth/session"
import { getAdminStats } from "@/lib/admin"

/** GET /api/admin/stats — platform canlı sayımları (ADMIN) */
export async function GET() {
  const denied = await requireRole(["ADMIN"])
  if (denied) return denied
  const stats = await getAdminStats()
  return NextResponse.json(stats)
}
