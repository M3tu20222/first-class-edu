import { NextResponse } from "next/server"
import { getActiveChildContext } from "@/lib/auth/session"
import { equipAvatar } from "@/lib/shop"
import { parseBody, avatarEquipSchema } from "@/lib/validate"

/** POST /api/child/avatar — sahip olunan avatarı kuşan { emoji } */
export async function POST(req: Request) {
  const ctx = await getActiveChildContext()
  if (!ctx) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 })

  const parsed = await parseBody(req, avatarEquipSchema)
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 })
  }

  const ok = await equipAvatar(ctx.childId, parsed.data.emoji)
  if (!ok) {
    return NextResponse.json({ error: "Kuşanılamaz (sahip değilsin)" }, { status: 400 })
  }
  return NextResponse.json({ ok: true, avatar: parsed.data.emoji })
}
