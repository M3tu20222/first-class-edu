import { ObjectId } from "mongodb"
import { getDb } from "@/lib/mongodb"

/**
 * Admin veri katmanı — yalnızca ADMIN API'lerinden çağrılır (requireRole ile).
 * Gerçek platform verisi üzerinde çalışır (User/childProfiles/gameSessions/...).
 */

export interface AdminStats {
  users: { total: number; byRole: Record<string, number> }
  childProfiles: number
  gameSessions: number
  schoolClasses: number
  assignments: number
}

/** Panel üst kısmı: canlı sayımlar (tek turda paralel) */
export async function getAdminStats(): Promise<AdminStats> {
  const db = await getDb()
  const [usersAgg, childProfiles, gameSessions, schoolClasses, assignments] =
    await Promise.all([
      db
        .collection("User")
        .aggregate([{ $group: { _id: "$role", count: { $sum: 1 } } }])
        .toArray(),
      db.collection("childProfiles").countDocuments(),
      db.collection("gameSessions").countDocuments(),
      db.collection("schoolClasses").countDocuments(),
      db.collection("assignments").countDocuments(),
    ])

  const byRole: Record<string, number> = {}
  let total = 0
  for (const r of usersAgg) {
    const role = (r._id as string) ?? "UNKNOWN"
    byRole[role] = r.count as number
    total += r.count as number
  }

  return { users: { total, byRole }, childProfiles, gameSessions, schoolClasses, assignments }
}

export interface AdminUser {
  id: string
  name: string
  email: string
  role: string
  createdAt: string | null
}

/** Kullanıcı listesi (şifre HARİÇ, en yeni önce, makul tavan) */
export async function listUsers(limit = 200): Promise<AdminUser[]> {
  const db = await getDb()
  const docs = await db
    .collection("User")
    .find({}, { projection: { password: 0 } })
    .sort({ createdAt: -1 })
    .limit(limit)
    .toArray()

  return docs.map((d) => ({
    id: String(d._id),
    name: (d.name as string) ?? "",
    email: (d.email as string) ?? "",
    role: (d.role as string) ?? "STUDENT",
    createdAt: d.createdAt ? new Date(d.createdAt as Date).toISOString() : null,
  }))
}

/** Bir kullanıcının rolünü güncelle */
export async function updateUserRole(id: string, role: string): Promise<boolean> {
  const db = await getDb()
  const res = await db
    .collection("User")
    .updateOne({ _id: new ObjectId(id) }, { $set: { role, updatedAt: new Date() } })
  return res.matchedCount > 0
}

/** Bir kullanıcıyı sil */
export async function deleteUser(id: string): Promise<boolean> {
  const db = await getDb()
  const res = await db.collection("User").deleteOne({ _id: new ObjectId(id) })
  return res.deletedCount > 0
}
