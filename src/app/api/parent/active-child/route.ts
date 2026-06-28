import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth/config"
import { getChildForParent } from "@/lib/children"
import { isScreenTimeLocked } from "@/lib/screentime"
import { parseBody, activeChildSchema } from "@/lib/validate"

const COOKIE = "active_child"

async function getParentId(): Promise<string | null> {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id || session.user.role !== "PARENT") return null
  return session.user.id
}

/**
 * POST /api/parent/active-child { childProfileId }
 * "Kim oynuyor?" — seçilen çocuğu aktif yap (httpOnly cookie).
 * Sahiplik doğrulanır: çocuk veliye ait olmalı.
 */
export async function POST(req: Request) {
  const parentId = await getParentId()
  if (!parentId) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 })

  const parsed = await parseBody(req, activeChildSchema)
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 })
  }
  const childProfileId = parsed.data.childProfileId

  const child = await getChildForParent(parentId, childProfileId)
  if (!child) return NextResponse.json({ error: "Bulunamadı" }, { status: 404 })

  const c = await cookies()
  c.set(COOKIE, childProfileId, {
    httpOnly: true,
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 gün
    sameSite: "lax",
  })

  return NextResponse.json({ ok: true, child })
}

/** GET /api/parent/active-child — şu anki aktif çocuk (cookie'den) */
export async function GET() {
  const parentId = await getParentId()
  if (!parentId) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 })

  const c = await cookies()
  const childId = c.get(COOKIE)?.value
  if (!childId) return NextResponse.json({ child: null })

  const child = await getChildForParent(parentId, childId)
  if (!child) {
    // cookie var ama çocuk artık veliye ait değil → temizle
    c.delete(COOKIE)
    return NextResponse.json({ child: null })
  }
  const screenTime = isScreenTimeLocked(child)
  return NextResponse.json({ child, screenTime })
}

/** DELETE /api/parent/active-child — aktif çocuğu temizle (çıkış) */
export async function DELETE() {
  const c = await cookies()
  c.delete(COOKIE)
  return NextResponse.json({ ok: true })
}
