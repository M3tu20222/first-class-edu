import { getServerSession } from "next-auth"
import { cookies } from "next/headers"
import { NextResponse } from "next/server"
import { authOptions } from "@/lib/auth/config"
import { getChildForParent } from "@/lib/children"
import type { ChildProfile } from "@/types/child"

/**
 * Aktif çocuk bağlamı yardımcısı.
 *
 * "Kim oynuyor?" akışı: veli giriş yapar, active_child cookie'sinde çocuğun id'si
 * saklanır. Bu yardımcı hem veli oturumunu hem cookie'yi doğrular ve sahiplik
 * kontrolüyle (çocuk → veli) aktif çocuğu döndürür.
 *
 * Tüm /api/child/* ve öğrenci sayfaları bunu kullanır.
 */
export async function getActiveChildContext(): Promise<{
  parentId: string
  childId: string
  child: ChildProfile
} | null> {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return null
  const parentId = session.user.id

  const c = await cookies()
  const childId = c.get("active_child")?.value
  if (!childId) return null

  const child = await getChildForParent(parentId, childId)
  if (!child) return null

  return { parentId, childId, child }
}

/** Sadece giriş yapmış velinin id'si (rol PARENT). */
export async function getParentId(): Promise<string | null> {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id || session.user.role !== "PARENT") return null
  return session.user.id
}

/** Giriş yapmış kullanıcının id + rolü. */
export async function getSessionUser(): Promise<{
  id: string
  role: string
} | null> {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return null
  return { id: session.user.id, role: session.user.role ?? "USER" }
}

/**
 * API rotaları için rol koruması (gerçek kilit — sayfa kilidi UX, bu güvenlik).
 * Yetki yoksa hazır NextResponse (401/403) döner; varsa null döner.
 *
 * Kullanım:
 *   const denied = await requireRole(["ADMIN"])
 *   if (denied) return denied
 */
export async function requireRole(roles: string[]): Promise<NextResponse | null> {
  const user = await getSessionUser()
  if (!user) return NextResponse.json({ error: "Yetkisiz — giriş gerekli" }, { status: 401 })
  if (!roles.includes(user.role)) {
    return NextResponse.json({ error: "Bu kaynağa erişim yetkin yok" }, { status: 403 })
  }
  return null
}
