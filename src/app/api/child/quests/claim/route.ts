import { NextResponse } from "next/server"
import { getActiveChildContext } from "@/lib/auth/session"
import { claimQuest } from "@/lib/quests"
import { parseBody, questClaimSchema } from "@/lib/validate"

/** POST /api/child/quests/claim — tamamlanmış görevin jeton ödülünü al { defId } */
export async function POST(req: Request) {
  const ctx = await getActiveChildContext()
  if (!ctx) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 })

  const parsed = await parseBody(req, questClaimSchema)
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 })
  }

  const reward = await claimQuest(ctx.childId, parsed.data.defId)
  if (reward === null) {
    return NextResponse.json({ error: "Talep edilemez" }, { status: 400 })
  }
  return NextResponse.json({ ok: true, reward, coins: (ctx.child.coins ?? 0) + reward })
}
