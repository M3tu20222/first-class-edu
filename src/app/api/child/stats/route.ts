import { NextResponse } from "next/server"
import { getActiveChildContext } from "@/lib/auth/session"
import { getChildStats } from "@/lib/children"

/** GET /api/child/stats — aktif çocuğun toplu istatistikleri (ilerleme paneli) */
export async function GET() {
  const ctx = await getActiveChildContext()
  if (!ctx) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 })
  const stats = await getChildStats(ctx.childId)
  return NextResponse.json({ child: ctx.child, stats })
}
