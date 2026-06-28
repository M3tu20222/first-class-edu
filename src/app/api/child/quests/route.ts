import { NextResponse } from "next/server"
import { getActiveChildContext } from "@/lib/auth/session"
import { getTodayQuestViews } from "@/lib/quests"

/** GET /api/child/quests — bugünün günlük görevleri (zenginleştirilmiş görünüm) */
export async function GET() {
  const ctx = await getActiveChildContext()
  if (!ctx) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 })
  const quests = await getTodayQuestViews(ctx.childId, ctx.parentId)
  return NextResponse.json({ quests, coins: ctx.child.coins ?? 0 })
}
