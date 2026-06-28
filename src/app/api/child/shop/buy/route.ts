import { NextResponse } from "next/server"
import { getActiveChildContext } from "@/lib/auth/session"
import { purchaseItem } from "@/lib/shop"
import { parseBody, shopBuySchema } from "@/lib/validate"

/** POST /api/child/shop/buy — item satın al { itemId } */
export async function POST(req: Request) {
  const ctx = await getActiveChildContext()
  if (!ctx) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 })

  const parsed = await parseBody(req, shopBuySchema)
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 })
  }

  const coins = await purchaseItem(ctx.childId, parsed.data.itemId)
  if (coins === null) {
    return NextResponse.json(
      { error: "Satın alınamadı (sahip veya bakiye yetersiz)" },
      { status: 400 }
    )
  }
  return NextResponse.json({ ok: true, coins })
}
