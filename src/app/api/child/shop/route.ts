import { NextResponse } from "next/server"
import { getActiveChildContext } from "@/lib/auth/session"
import { getShopView } from "@/lib/shop"

/** GET /api/child/shop — dükkan katalogu + sahiplik + bakiye */
export async function GET() {
  const ctx = await getActiveChildContext()
  if (!ctx) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 })
  const view = await getShopView(ctx.childId)
  if (!view) return NextResponse.json({ error: "Çocuk bulunamadı" }, { status: 404 })
  return NextResponse.json(view)
}
