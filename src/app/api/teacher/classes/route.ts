import { NextResponse } from "next/server"
import { getSessionUser } from "@/lib/auth/session"
import { createClass, getTeacherClasses } from "@/lib/classes"
import { parseBody, createClassSchema } from "@/lib/validate"

/** GET /api/teacher/classes — öğretmenin sınıfları */
export async function GET() {
  const user = await getSessionUser()
  if (!user || user.role !== "TEACHER") {
    return NextResponse.json({ error: "Yetkisiz" }, { status: 401 })
  }
  const classes = await getTeacherClasses(user.id)
  return NextResponse.json({ classes })
}

/** POST /api/teacher/classes — yeni sınıf { name } */
export async function POST(req: Request) {
  const user = await getSessionUser()
  if (!user || user.role !== "TEACHER") {
    return NextResponse.json({ error: "Yetkisiz" }, { status: 401 })
  }
  const parsed = await parseBody(req, createClassSchema)
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 })
  }
  const cls = await createClass(user.id, parsed.data.name)
  return NextResponse.json(cls, { status: 201 })
}
