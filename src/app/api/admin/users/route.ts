import { NextResponse } from "next/server"
import { requireRole } from "@/lib/auth/session"
import { listUsers } from "@/lib/admin"

/** GET /api/admin/users — kullanıcı listesi (ADMIN, şifre hariç) */
export async function GET() {
  const denied = await requireRole(["ADMIN"])
  if (denied) return denied
  const users = await listUsers()
  return NextResponse.json({ users })
}
