import { NextResponse } from "next/server"
import { ObjectId } from "mongodb"
import { getSessionUser } from "@/lib/auth/session"
import { parseBody, adminRoleSchema } from "@/lib/validate"
import { updateUserRole, deleteUser } from "@/lib/admin"

/** ADMIN doğrulama + hedef id kontrolü (kendine kilit atmayı önler) */
async function guard(id: string) {
  const me = await getSessionUser()
  if (!me || me.role !== "ADMIN") {
    return { error: NextResponse.json({ error: "Yetkisiz" }, { status: 401 }) }
  }
  if (!ObjectId.isValid(id)) {
    return { error: NextResponse.json({ error: "Geçersiz id" }, { status: 400 }) }
  }
  if (me.id === id) {
    return {
      error: NextResponse.json(
        { error: "Kendi hesabını buradan değiştiremez/silemezsin" },
        { status: 400 }
      ),
    }
  }
  return { me }
}

/** PATCH /api/admin/users/[id] { role } — rol değiştir */
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const g = await guard(id)
  if (g.error) return g.error

  const parsed = await parseBody(req, adminRoleSchema)
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 })

  const ok = await updateUserRole(id, parsed.data.role)
  if (!ok) return NextResponse.json({ error: "Kullanıcı bulunamadı" }, { status: 404 })
  return NextResponse.json({ ok: true })
}

/** DELETE /api/admin/users/[id] — kullanıcı sil */
export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const g = await guard(id)
  if (g.error) return g.error

  const ok = await deleteUser(id)
  if (!ok) return NextResponse.json({ error: "Kullanıcı bulunamadı" }, { status: 404 })
  return NextResponse.json({ ok: true })
}
