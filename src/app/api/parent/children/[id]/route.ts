import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth/config"
import { getChildForParent, getChildStats, removeChild } from "@/lib/children"
import { setScreenTimeLimit } from "@/lib/screentime"
import { parseBody, screenTimeSchema } from "@/lib/validate"

async function getParentId(): Promise<string | null> {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id || session.user.role !== "PARENT") return null
  return session.user.id
}

/** GET /api/parent/children/[id] — çocuk + tam istatistik */
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const parentId = await getParentId()
  if (!parentId) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 })

  const { id } = await params
  const child = await getChildForParent(parentId, id)
  if (!child) return NextResponse.json({ error: "Bulunamadı" }, { status: 404 })

  const stats = await getChildStats(id)
  return NextResponse.json({ child, stats })
}

/** DELETE /api/parent/children/[id] — çocuğu (ve oturumlarını) sil */
export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const parentId = await getParentId()
  if (!parentId) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 })

  const { id } = await params
  await removeChild(parentId, id)
  return NextResponse.json({ ok: true })
}

/**
 * PATCH /api/parent/children/[id] — güncelleme.
 *   { screenTimeLimitMin } → günlük oyun süresi limiti (0 = limitsiz)
 */
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const parentId = await getParentId()
  if (!parentId) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 })

  const { id } = await params
  const parsed = await parseBody(req, screenTimeSchema)
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 })
  }

  const limit = Math.max(0, Math.min(600, parsed.data.screenTimeLimitMin))
  const ok = await setScreenTimeLimit(id, parentId, limit)
  if (!ok) return NextResponse.json({ error: "Bulunamadı" }, { status: 404 })
  return NextResponse.json({ ok: true, screenTimeLimitMin: limit })
}
