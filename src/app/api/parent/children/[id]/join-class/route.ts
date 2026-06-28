import { NextResponse } from "next/server"
import { getParentId } from "@/lib/auth/session"
import { getChildForParent } from "@/lib/children"
import { joinClassByCode } from "@/lib/classes"
import { parseBody, joinClassSchema } from "@/lib/validate"

/**
 * POST /api/parent/children/[id]/join-class { code }
 * Veli, çocuğunu sınıf koduyla bir sınıfa bağlar.
 * Sahiplik doğrulanır (çocuk → veli).
 */
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const parentId = await getParentId()
  if (!parentId) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 })

  const { id } = await params
  // Çocuk veliye ait mi?
  const child = await getChildForParent(parentId, id)
  if (!child) return NextResponse.json({ error: "Bulunamadı" }, { status: 404 })

  const parsed = await parseBody(req, joinClassSchema)
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 })
  }

  const ok = await joinClassByCode(id, parsed.data.code)
  if (!ok) {
    return NextResponse.json({ error: "Geçersiz sınıf kodu" }, { status: 400 })
  }
  return NextResponse.json({ ok: true })
}
