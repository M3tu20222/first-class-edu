import { NextResponse } from "next/server"
import { getSessionUser } from "@/lib/auth/session"
import { createAssignment } from "@/lib/classes"
import { parseBody, assignmentSchema } from "@/lib/validate"

/** POST /api/teacher/assignments — sınıfa oyun ödevi ata
 *  { classId, gameId, title, targetCount, dueDate? }
 */
export async function POST(req: Request) {
  const user = await getSessionUser()
  if (!user || user.role !== "TEACHER") {
    return NextResponse.json({ error: "Yetkisiz" }, { status: 401 })
  }
  const parsed = await parseBody(req, assignmentSchema)
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 })
  }
  const assignment = await createAssignment(user.id, {
    classId: parsed.data.classId,
    gameId: parsed.data.gameId,
    title: parsed.data.title ?? "",
    targetCount: parsed.data.targetCount ?? 3,
    dueDate: parsed.data.dueDate,
  })
  if (!assignment) return NextResponse.json({ error: "Sınıf bulunamadı" }, { status: 404 })
  return NextResponse.json(assignment, { status: 201 })
}
