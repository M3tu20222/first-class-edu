import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth/config"
import { getChildForParent } from "@/lib/children"
import { BADGES } from "@/lib/badges"

/**
 * GET /api/badges?childId=...
 * Tüm rozetleri + bu çocuk için kazanılmış mı durumunu döndürür.
 * Faz 1 rozet motoru + Faz 3 rozet koleksiyonu UI'ı bunu kullanır.
 */
export async function GET(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Yetkisiz" }, { status: 401 })
  }

  const { searchParams } = new URL(req.url)
  const childId = searchParams.get("childId")
  if (!childId) {
    return NextResponse.json({ error: "childId gerekli" }, { status: 400 })
  }

  // Sahiplik: çocuk giriş yapan veliye ait olmalı
  const child = await getChildForParent(session.user.id, childId)
  if (!child) {
    return NextResponse.json({ error: "Bulunamadı" }, { status: 404 })
  }

  const earned = new Set(child.badgeIds ?? [])
  const badges = BADGES.map((b) => ({ ...b, earned: earned.has(b.id) }))
  return NextResponse.json({ badges, earnedCount: badges.filter((b) => b.earned).length })
}
