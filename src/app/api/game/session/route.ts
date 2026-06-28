import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth/config"
import { recordGameSession } from "@/lib/children"
import { parseBody, gameResultSchema } from "@/lib/validate"
import type { GameResult } from "@/types/game"
import type { GameSessionResponse } from "@/types/game"

const COOKIE = "active_child"

/**
 * POST /api/game/session
 * Bir oyunun sonucunu aktif çocuğa işler:
 *   - aktif çocuk cookie'den okunur ("Kim oynuyor?")
 *   - sahiplik doğrulanır (çocuk → giriş yapan veli)
 *   - XP/jeton/seviye/seri güncellenir, gameSessions'a tam kayıt düşülür
 */
export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Yetkisiz" }, { status: 401 })
  }
  const parentId = session.user.id

  // Aktif çocuk
  const c = await cookies()
  const childId = c.get(COOKIE)?.value
  if (!childId) {
    return NextResponse.json({ error: "Aktif çocuk yok" }, { status: 400 })
  }

  const parsed = await parseBody(req, gameResultSchema)
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 })
  }
  const result: GameResult = parsed.data

  const rec = await recordGameSession(parentId, childId, result)
  if (!rec) {
    return NextResponse.json({ error: "Kaydedilemedi" }, { status: 400 })
  }

  const response: GameSessionResponse = {
    xpEarned: rec.xpEarned,
    coinsEarned: rec.coinsEarned,
    newBadges: rec.newBadges,
    leveledUp: rec.leveledUp,
    newLevel: rec.leveledUp ? rec.child.level : undefined,
    totalXp: rec.child.xp,
  }
  return NextResponse.json(response)
}
