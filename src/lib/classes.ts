import { ObjectId } from "mongodb"
import { getDb } from "@/lib/mongodb"
import type { SchoolClass, Assignment, ClassReport, ClassMemberReport } from "@/types/teacher"

/**
 * Öğretmen Sınıf & Ödev yönetimi — Faz 4.
 *
 * - Öğretmen sınıf oluşturur (katılım kodu üretilir).
 * - Veli, çocuğunu kodla sınıfa bağlar.
 * - Öğretmen sınıfa oyun ödevi atar.
 * - Sınıf raporu: üye başına istatistik + ödev tamamlanma.
 */

const CLASS_COLL = "schoolClasses"
const ASSIGN_COLL = "assignments"

function byId(id: string) {
  return { _id: new ObjectId(id) } as unknown as Pick<SchoolClass, "_id">
}

function genCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789" // kolay okunur (I/O/0/1 yok)
  let s = ""
  for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)]
  return s
}

/** Yeni sınıf oluştur (benzersiz kodla) */
export async function createClass(
  teacherId: string,
  name: string
): Promise<SchoolClass> {
  const db = await getDb()
  const now = new Date()
  let code = genCode()
  // Kod çakışmasını önle (en fazla 5 deneme)
  for (let i = 0; i < 5; i++) {
    const exists = await db.collection(CLASS_COLL).findOne({ code })
    if (!exists) break
    code = genCode()
  }
  const doc: SchoolClass = {
    teacherId,
    name: name.trim(),
    code,
    memberChildIds: [],
    createdAt: now,
    updatedAt: now,
  }
  const res = await db.collection<SchoolClass>(CLASS_COLL).insertOne(doc)
  return { ...doc, _id: res.insertedId.toString() }
}

/** Öğretmenin sınıfları */
export async function getTeacherClasses(teacherId: string): Promise<SchoolClass[]> {
  const db = await getDb()
  const docs = await db
    .collection<SchoolClass>(CLASS_COLL)
    .find({ teacherId })
    .sort({ createdAt: -1 })
    .toArray()
  return docs.map((d) => ({ ...d, _id: String(d._id) }))
}

/** Belirli sınıf (öğretmen sahipliği kontrolü ile) */
async function getClassForTeacher(
  teacherId: string,
  classId: string
): Promise<SchoolClass | null> {
  const db = await getDb()
  const doc = await db.collection<SchoolClass>(CLASS_COLL).findOne({
    ...byId(classId),
    teacherId,
  })
  return doc ? { ...doc, _id: String(doc._id) } : null
}

/** Veli, çocuğunu kodla sınıfa bağla (çocuğun sahibi veli olmalı) */
export async function joinClassByCode(childId: string, code: string): Promise<boolean> {
  const db = await getDb()
  const cls = await db.collection<SchoolClass>(CLASS_COLL).findOne({
    code: code.toUpperCase().trim(),
  })
  if (!cls) return false
  await db.collection<SchoolClass>(CLASS_COLL).updateOne(
    { _id: cls._id },
    { $addToSet: { memberChildIds: childId } }
  )
  return true
}

/** Ödev oluştur */
export async function createAssignment(
  teacherId: string,
  input: { classId: string; gameId: string; title: string; targetCount: number; dueDate?: string }
): Promise<Assignment | null> {
  const cls = await getClassForTeacher(teacherId, input.classId)
  if (!cls) return null
  const db = await getDb()
  const doc: Assignment = {
    classId: input.classId,
    teacherId,
    gameId: input.gameId,
    title: input.title.trim() || "Ödev",
    targetCount: Math.max(1, input.targetCount),
    dueDate: input.dueDate,
    createdAt: new Date(),
  }
  const res = await db.collection<Assignment>(ASSIGN_COLL).insertOne(doc)
  return { ...doc, _id: res.insertedId.toString() }
}

/** Sınıfın tüm ödevleri */
async function getAssignments(classId: string): Promise<Assignment[]> {
  const db = await getDb()
  const docs = await db
    .collection<Assignment>(ASSIGN_COLL)
    .find({ classId })
    .sort({ createdAt: -1 })
    .toArray()
  return docs.map((d) => ({ ...d, _id: String(d._id) }))
}

/**
 * Sınıf raporu: üye başına istatistik + ödev tamamlanma.
 * gameSessions üzerinden toplanır.
 */
export async function getClassReport(
  teacherId: string,
  classId: string
): Promise<ClassReport | null> {
  const cls = await getClassForTeacher(teacherId, classId)
  if (!cls) return null
  const db = await getDb()
  const memberIds = cls.memberChildIds ?? []
  const assignments = await getAssignments(classId)

  // Üyelerin profilleri
  const memberProfiles =
    memberIds.length > 0
      ? await db
          .collection("childProfiles")
          .find({ _id: { $in: memberIds.map((id) => new ObjectId(id)) } })
          .toArray()
      : []

  // Tüm üye oturumları
  const sessions =
    memberIds.length > 0
      ? await db
          .collection("gameSessions")
          .find({ childProfileId: { $in: memberIds } })
          .sort({ playedAt: -1 })
          .toArray()
      : []

  const now = Date.now()
  const members: ClassMemberReport[] = memberProfiles.map((p) => {
    const childId = String(p._id)
    const childSessions = sessions.filter((s) => s.childProfileId === childId)
    const lastPlayedAt = childSessions[0]?.playedAt as Date | undefined

    const totalCorrect = childSessions.reduce((sum, s) => sum + (s.correct ?? 0), 0)
    const totalQuestions = childSessions.reduce((sum, s) => sum + (s.total ?? 0), 0)
    const accuracy = totalQuestions > 0 ? totalCorrect / totalQuestions : 0

    // "Kim geride?" kuralı: hiç oynamamış / 3+ gün pasif / yeterli oyunda düşük doğruluk
    const daysSince = lastPlayedAt
      ? (now - new Date(lastPlayedAt).getTime()) / 86_400_000
      : Infinity
    let atRisk = false
    let riskReason: string | undefined
    if (childSessions.length === 0) {
      atRisk = true
      riskReason = "Hiç oynamadı"
    } else if (daysSince >= 3) {
      atRisk = true
      riskReason = `${Math.floor(daysSince)} gündür pasif`
    } else if (childSessions.length >= 3 && accuracy < 0.5) {
      atRisk = true
      riskReason = `Doğruluk düşük (%${Math.round(accuracy * 100)})`
    }

    const assignmentProgress: Record<string, number> = {}
    for (const a of assignments) {
      assignmentProgress[a._id as string] = childSessions.filter(
        (s) => s.gameId === a.gameId
      ).length
    }
    return {
      childId,
      name: p.name,
      avatar: p.avatar,
      level: p.level ?? 1,
      xp: p.xp ?? 0,
      streak: p.streak?.count ?? 0,
      totalGames: childSessions.length,
      totalCorrect,
      totalQuestions,
      accuracy,
      lastPlayedAt: lastPlayedAt ? new Date(lastPlayedAt) : undefined,
      daysSinceActive: childSessions.length === 0 ? null : Math.floor(daysSince),
      atRisk,
      riskReason,
      assignmentProgress,
    }
  })

  // Ödev tamamlanma sayısı
  const assignmentsWithCount = assignments.map((a) => ({
    ...a,
    completedCount: members.filter(
      (m) => (m.assignmentProgress[a._id as string] ?? 0) >= a.targetCount
    ).length,
  }))

  return { class: cls, members, assignments: assignmentsWithCount }
}
