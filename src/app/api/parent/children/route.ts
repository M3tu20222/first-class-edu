import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth/config"
import { getChildrenOfParent, createChildProfile } from "@/lib/children"
import { parseBody, createChildSchema } from "@/lib/validate"

/** Oturum açmış veliyi döndürür, değilse null */
async function getParentId(): Promise<string | null> {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id || session.user.role !== "PARENT") return null
  return session.user.id
}

/** GET /api/parent/children — velinin tüm çocukları */
export async function GET() {
  const parentId = await getParentId()
  if (!parentId) {
    return NextResponse.json({ error: "Yetkisiz" }, { status: 401 })
  }
  const children = await getChildrenOfParent(parentId)
  return NextResponse.json(children)
}

/** POST /api/parent/children — yeni çocuk profili oluştur */
export async function POST(req: Request) {
  const parentId = await getParentId()
  if (!parentId) {
    return NextResponse.json({ error: "Yetkisiz" }, { status: 401 })
  }

  const parsed = await parseBody(req, createChildSchema)
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 })
  }

  const child = await createChildProfile(parentId, parsed.data)
  return NextResponse.json(child, { status: 201 })
}
